import { eq } from 'drizzle-orm';

import { db } from '../db/client';
import { transactions, type TransactionKind } from '../db/schema';
import type { DayString } from '../date';
import { wouldOverdraw, type AccountSeed, type LedgerMovement } from '../domain/position';
import { formatMoney } from '../money';
import { getMovements } from './ledger';
import { getAccounts } from './reference';

/**
 * Why a movement cannot be saved, or null if it can.
 *
 * Refuses anything that would leave an account below zero, which real money
 * does not do on its own. Callers ask before writing anything at all, so a
 * refused entry leaves no half made person or agreement behind.
 *
 * `previousId` is the transaction being replaced, for an edit: left out of the
 * history and used as the baseline, so an edit is only refused for making
 * things worse.
 */
export async function findOverdraft(
  candidate: {
    day: DayString;
    kind: TransactionKind;
    amount: number;
    accountId?: string | null;
    counterAccountId?: string | null;
  },
  previousId?: string,
): Promise<string | null> {
  if (!candidate.accountId) return null;

  const [accountRows, otherMovements, previousRow] = await Promise.all([
    getAccounts(),
    getMovements(undefined, candidate.day, previousId),
    previousId
      ? db.select().from(transactions).where(eq(transactions.id, previousId)).limit(1)
      : Promise.resolve([]),
  ]);

  const seeds: AccountSeed[] = accountRows.map((a) => ({
    id: a.id,
    kind: a.kind,
    openingBalance: a.openingBalance,
  }));

  const overdraft = wouldOverdraw(seeds, otherMovements, previousRow[0] ?? null, {
    ...candidate,
    accountId: candidate.accountId,
    counterAccountId: candidate.counterAccountId ?? null,
  });
  if (!overdraft) return null;

  const name = accountRows.find((a) => a.id === overdraft.accountId)?.name ?? 'That account';
  return `${name} would go to ${formatMoney(overdraft.wouldBe)}. Set what is really in it on the Accounts page, or check the amount.`;
}
