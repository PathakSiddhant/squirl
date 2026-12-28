import { eq } from 'drizzle-orm';

import { db } from '../db/client';
import { debts } from '../db/schema';
import { computeDebtPosition } from '../domain/interest';
import { getDebtMovements } from './ledger';

/**
 * Keeps an agreement in step with its entries after one is added, edited or
 * deleted. With no entries left it is removed, fully repaid it is settled, and
 * a settled one that owes something again is reopened. A written off one stays.
 */
export async function syncDebt(debtId: string | null | undefined, asOf: string): Promise<void> {
  if (!debtId) return;

  const [debt] = await db.select().from(debts).where(eq(debts.id, debtId)).limit(1);
  if (!debt) return;

  const events = await getDebtMovements(debtId);
  if (events.length === 0) {
    await db.delete(debts).where(eq(debts.id, debtId));
    return;
  }
  if (debt.status === 'written_off') return;

  const position = computeDebtPosition(
    { openedOn: debt.openedOn, interestKind: debt.interestKind, rateBpsPerMonth: debt.rateBpsPerMonth },
    events.map((e) =>
      e.kind === 'lend' || e.kind === 'borrow'
        ? ({ type: 'principal', day: e.day, amount: e.amount } as const)
        : ({ type: 'repayment', day: e.day, amount: e.amount, interestPart: e.interestPart } as const),
    ),
    asOf,
  );

  const settled = position.isCleared && position.principalAdvanced > 0;
  if (settled && debt.status === 'open') {
    await db.update(debts).set({ status: 'settled', closedOn: asOf }).where(eq(debts.id, debtId));
  } else if (!settled && debt.status === 'settled') {
    await db.update(debts).set({ status: 'open', closedOn: null }).where(eq(debts.id, debtId));
  }
}
