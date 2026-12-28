import { addDays, isDayString, type DayString } from '../date';

/** The window History shows: a preset counted back from today, or two picked days. */

const PRESETS = ['30', '90', '365'] as const;

export type HistoryRange = (typeof PRESETS)[number] | 'custom';

export interface HistoryWindow {
  range: HistoryRange;
  /** Missing means no limit on that side. */
  from?: DayString;
  to?: DayString;
}

/**
 * A date field reports years like 0002 while "2027" is still being typed, so
 * anything before 2000 is treated as not finished rather than as a real day.
 */
export function pickedDay(value: string | null | undefined): DayString | undefined {
  return isDayString(value) && value >= '2000-01-01' ? value : undefined;
}

export function resolveHistoryRange(
  params: { range?: unknown; from?: unknown; to?: unknown },
  today: DayString,
): HistoryWindow {
  if (params.range === 'custom') {
    const from = pickedDay(typeof params.from === 'string' ? params.from : undefined);
    const to = pickedDay(typeof params.to === 'string' ? params.to : undefined);
    // A backwards pair is the same window, picked in the other order.
    if (from && to && from > to) return { range: 'custom', from: to, to: from };
    return { range: 'custom', from, to };
  }

  const range = PRESETS.find((preset) => preset === params.range) ?? '30';
  return { range, from: addDays(today, -Number(range)) };
}
