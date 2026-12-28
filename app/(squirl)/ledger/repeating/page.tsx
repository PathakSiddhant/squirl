import { Repeat } from '@phosphor-icons/react/dist/ssr/Repeat';

import { AddRecurringButton } from '@/components/recurring/recurring-form';
import { RecurringList, type RecurringRow } from '@/components/recurring/recurring-list';
import { Empty, PageHeader } from '@/components/ui/primitives';
import { today as istToday } from '@/lib/date';
import { getRecurring } from '@/lib/queries/recurring';
import { getAccounts, getCategories } from '@/lib/queries/reference';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Repeating' };

export default async function RepeatingPage() {
  const asOf = istToday();
  const [views, accounts, categories] = await Promise.all([
    getRecurring(asOf),
    getAccounts(),
    getCategories(),
  ]);

  const options = {
    accounts: accounts.map((a) => ({ id: a.id, name: a.name })),
    categories: categories.map((c) => ({ id: c.id, name: c.name, flow: c.flow })),
  };

  const rows: RecurringRow[] = views.map((v) => ({
    id: v.rule.id,
    name: v.rule.name,
    kind: v.rule.kind as 'expense' | 'income' | 'transfer',
    amount: v.rule.amount,
    accountId: v.rule.accountId,
    counterAccountId: v.rule.counterAccountId,
    categoryId: v.rule.categoryId,
    intervalUnit: v.rule.intervalUnit,
    intervalCount: v.rule.intervalCount,
    startsOn: v.rule.startsOn,
    endsOn: v.rule.endsOn,
    autoPost: v.rule.autoPost,
    method: v.rule.method,
    note: v.rule.note,
    accountName: v.accountName,
    counterAccountName: v.counterAccountName,
    categoryName: v.categoryName,
    categoryIcon: v.categoryIcon,
    nextDueOn: v.rule.nextDueOn,
    lastPostedOn: v.rule.lastPostedOn,
    postedCount: v.rule.postedCount,
    active: v.rule.active,
    overdue: v.overdue,
    perYear: v.perYear,
    finished: v.finished,
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Repeating"
        subtitle="Subscriptions, auto-debits and anything else that comes back every month"
        action={<AddRecurringButton options={options} />}
      />

      {rows.length === 0 ? (
        <div className="rounded-md border border-line bg-surface">
          <Empty
            icon={<Repeat size={22} />}
            title="Nothing repeating yet"
            body="Add your subscriptions and auto-debits here. The ones that leave your account on their own get logged automatically on the day, so a ₹179 you never noticed is never a mystery on your statement again."
          />
        </div>
      ) : (
        <RecurringList rows={rows} options={options} today={asOf} />
      )}

      {rows.length > 0 ? (
        <div className="rounded-md border border-line bg-surface px-4 py-3.5">
          <h2 className="text-[0.9375rem] font-semibold text-ink">How this works</h2>
          <p className="mt-1 max-w-[70ch] text-[0.875rem] leading-relaxed text-ink-2">
            Money moves only when it is logged. When a date arrives, a prompt appears here: log it,
            or say you already did. Anything you mark <strong className="font-medium text-ink">auto</strong> is written into
            your history on its due date without asking, because the bank takes it whether you are
            watching or not. If the app was closed when a charge fell due, it catches up the next
            time you open it. Every posted charge is a normal entry you can open, edit or delete.
          </p>
        </div>
      ) : null}
    </div>
  );
}

