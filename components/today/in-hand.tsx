'use client';

import { ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { cn } from '@/lib/cn';
import { formatMoney } from '@/lib/money';

/**
 * The headline: what you are holding right now.
 *
 * It is the sum of what has been logged and nothing else, so it can be checked
 * against a banking app line by line. Bills that are coming up are listed next
 * to it and only come off once they are logged.
 */
export function InHand({
  inHand,
  accounts,
}: {
  inHand: number;
  accounts: Array<{ id: string; name: string; balance: number }>;
}) {
  const display = useCountUp(inHand);

  return (
    <section className="flex flex-col rounded-md border border-line bg-surface">
      <div className="px-5 pb-4 pt-5">
        <h2 className="label">In hand</h2>
        <p className={cn('hero-figure mt-2', inHand < 0 ? 'text-[var(--i-owe-text)]' : 'text-ink')}>
          {formatMoney(display, { paise: inHand % 100 !== 0 })}
        </p>
        <p className="mt-2 max-w-[52ch] text-[0.875rem] text-ink-2">
          {inHand < 0
            ? 'More has gone out than was ever logged coming in. Fix the balance on Accounts.'
            : 'What you have logged, and nothing taken off in advance.'}
        </p>
      </div>

      <dl className="space-y-1.5 border-t border-line px-5 py-3 text-[0.8125rem]">
        {accounts.map((account) => (
          <div key={account.id} className="flex items-center justify-between gap-3">
            <dt className="truncate text-ink-2">{account.name}</dt>
            <dd className="money text-ink">{formatMoney(account.balance)}</dd>
          </div>
        ))}
      </dl>

      <Link
        href="/ledger/accounts"
        className="mt-auto flex items-center justify-between gap-2 border-t border-line px-5 py-2.5 text-[0.8125rem] text-ink-2 transition-colors hover:bg-surface-2"
      >
        <span>Does your bank say something else?</span>
        <ArrowRight size={13} />
      </Link>
    </section>
  );
}

/**
 * Counts to the value so a change is impossible to miss.
 * Honours reduced motion by landing on the number immediately.
 */
function useCountUp(target: number): number {
  const reduceMotion = useReducedMotion();
  const [value, setValue] = useState(target);

  useEffect(() => {
    if (reduceMotion) {
      setValue(target);
      return;
    }
    let frame = 0;
    const duration = 520;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 4))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, reduceMotion]);

  return value;
}
