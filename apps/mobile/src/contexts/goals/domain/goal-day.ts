import type { GoalDay, LocalDay } from '../contract';
import type { LocalCalendar } from './local-calendar';

/** One row of the goal's history: from `effectiveFrom` on, the goal is `minutes` (0: off). */
export interface GoalChange {
  effectiveFrom: LocalDay;
  minutes: number;
  /** Epoch ms of the change (the latest wins within a day). */
  setAt: number;
}

/** What moving time counts: an Activity's start and its moving seconds (recorded + estimated). */
export interface GoalActivityStart {
  startedAt: number;
  movingS: number;
}

/** Oldest change first; the latest of one day last. */
export const byDay = (a: GoalChange, b: GoalChange) =>
  a.effectiveFrom < b.effectiveFrom ? -1 : a.effectiveFrom > b.effectiveFrom ? 1 : a.setAt - b.setAt;

const minutesOf = (c: GoalChange | null): number | null => (c && c.minutes > 0 ? c.minutes : null);

/** The goal in force on `day` (null: off or never set): the latest change made on or before it. */
export function goalOn(day: LocalDay, history: readonly GoalChange[]): number | null {
  let inForce: GoalChange | null = null;
  for (const c of [...history].sort(byDay)) {
    if (c.effectiveFrom > day) {
      break;
    }
    inForce = c;
  }
  return minutesOf(inForce);
}

/** A day judged by its goal (not frozen: settling the streak decides that). */
export const goalDay = (day: LocalDay, startsAt: number, goalMinutes: number | null, movingS: number): GoalDay => ({
  day,
  startsAt,
  goalMinutes,
  movingS,
  met: goalMinutes != null && movingS >= goalMinutes * 60,
  frozen: false,
});

/** Moving seconds per local day the Activities started on. */
export function movingByDay(starts: readonly GoalActivityStart[], calendar: LocalCalendar): Map<LocalDay, number> {
  const moving = new Map<LocalDay, number>();
  for (const s of starts) {
    const day = calendar.dayOf(s.startedAt);
    moving.set(day, (moving.get(day) ?? 0) + Math.max(0, s.movingS));
  }
  return moving;
}

/**
 * Every day from `from` to `today`, oldest first, each judged by the goal in force then. An Activity
 * counts in full on the local day it started (a 23:40–00:20 walk counts for the first day). The
 * history is sorted once and walked alongside the days.
 */
export function judgeDays(
  starts: readonly GoalActivityStart[],
  history: readonly GoalChange[],
  calendar: LocalCalendar,
  from: LocalDay,
  today: LocalDay
): GoalDay[] {
  const moving = movingByDay(starts, calendar);
  const changes = [...history].sort(byDay);
  let next = 0;
  let inForce: GoalChange | null = null;
  const days: GoalDay[] = [];
  for (let day = from; day <= today; day = calendar.addDays(day, 1)) {
    while (next < changes.length && changes[next].effectiveFrom <= day) {
      inForce = changes[next];
      next += 1;
    }
    days.push(goalDay(day, calendar.startOf(day), minutesOf(inForce), moving.get(day) ?? 0));
  }
  return days;
}
