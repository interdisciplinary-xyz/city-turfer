import { ACTIVITY_TYPES } from '@/constants/activity';
import { type ActivityType, weekStartOf } from '@/shared-kernel';

import type { ActivityListItem } from '../contract';

export interface Totals {
  count: number;
  distanceM: number;
  movingS: number;
}
export interface WeekBar extends Totals {
  weekStart: number; // local Monday 00:00, epoch ms
}
export interface ActivityStats {
  thisWeek: Totals;
  weeks: WeekBar[]; // oldest first, ends with the current week
  byType: Record<ActivityType, Totals>;
  allTime: Totals;
  /** Distinct local calendar days with at least one activity (counted on the day it started). */
  activeDays: number;
  /** Calendar days from the local day of the first activity to today (0 on that day); null without one. */
  daysSinceFirst: number | null;
}

const empty = (): Totals => ({ count: 0, distanceM: 0, movingS: 0 });
const add = (t: Totals, a: ActivityListItem) => {
  t.count++;
  t.distanceM += a.distanceM;
  t.movingS += a.movingS;
};

/** Whole local calendar days from `from` to `to` (DST-proof: compares dates, never 24 h steps). */
function localDaysBetween(from: number, to: number): number {
  const utcDay = (ms: number) => {
    const d = new Date(ms);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  };
  return Math.round((utcDay(to) - utcDay(from)) / 86_400_000);
}

/** Totals for the Stats tab; distances include street-routed gap estimates (as in History). */
export function activityStats(items: readonly ActivityListItem[], now: number, weekCount = 8): ActivityStats {
  const current = weekStartOf(now);
  const weeks: WeekBar[] = [];
  for (let i = weekCount - 1; i >= 0; i--) {
    // Step back by calendar days (not 7 × 24 h) so DST changes keep Mondays aligned.
    const d = new Date(current);
    d.setDate(d.getDate() - 7 * i);
    weeks.push({ weekStart: d.getTime(), ...empty() });
  }
  const byType = Object.fromEntries(ACTIVITY_TYPES.map((t) => [t, empty()])) as Record<ActivityType, Totals>;
  const allTime = empty();
  const days = new Set<string>();
  let first = Infinity;
  for (const a of items) {
    first = Math.min(first, a.startedAt);
    add(allTime, a);
    const d = new Date(a.startedAt);
    days.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
    add(byType[a.type], a);
    const ws = weekStartOf(a.startedAt);
    const bar = weeks.find((w) => w.weekStart === ws);
    if (bar) {
      add(bar, a);
    }
  }
  const daysSinceFirst = Number.isFinite(first) ? Math.max(0, localDaysBetween(first, now)) : null;
  return { thisWeek: weeks[weeks.length - 1], weeks, byType, allTime, activeDays: days.size, daysSinceFirst };
}
