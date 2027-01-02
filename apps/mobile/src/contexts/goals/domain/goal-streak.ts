import type { GoalDay, LocalDay, StreakState } from '../contract';
import { STREAK_FREEZE } from './daily-goal.constants';
import { type GoalActivityStart, type GoalChange, judgeDays } from './goal-day';
import type { LocalCalendar } from './local-calendar';

/**
 * Streak and streak freeze (docs/plans/streak-freeze-2027-01-02.md), derived from the goal and
 * Activity history, never stored: every day from the first goal day settled in order.
 */

/** Before the first day: no run, nothing held. */
export const streakStart = (): StreakState => ({ run: 0, held: 0, sinceEarn: 0, lastFrozen: null });

/** A day with the state at its start. */
export interface SettledDay {
  day: GoalDay;
  before: StreakState;
}

const withFrozen = (day: GoalDay, frozen: boolean): GoalDay => (day.frozen === frozen ? day : { ...day, frozen });

/**
 * Settles one day (its `frozen` flag is decided here, whatever it was):
 * - goal off or never set: the run ends, nothing is spent, held freezes stay;
 * - met: the run and the count to the next freeze grow; every `earnEveryDays`-th earns one, up to
 *   `maxHeld` (an earn at the cap is lost);
 * - today, not met: pending, nothing changes (the day isn't over);
 * - a past miss with a freeze held and a run going: frozen, one freeze spent, the run and the count
 *   stay as they were;
 * - any other past miss: the run ends, held freezes stay.
 * A day returns unchanged (same object) when its flag already was right.
 */
export function settleDay(state: StreakState, day: GoalDay, today: LocalDay): { day: GoalDay; next: StreakState } {
  if (day.goalMinutes == null) {
    return { day: withFrozen(day, false), next: { ...state, run: 0, sinceEarn: 0 } };
  }
  if (day.met) {
    const sinceEarn = state.sinceEarn + 1;
    const earned = sinceEarn >= STREAK_FREEZE.earnEveryDays;
    return {
      day: withFrozen(day, false),
      next: {
        ...state,
        run: state.run + 1,
        held: earned ? Math.min(STREAK_FREEZE.maxHeld, state.held + 1) : state.held,
        sinceEarn: earned ? 0 : sinceEarn,
      },
    };
  }
  if (day.day >= today) {
    return { day: withFrozen(day, false), next: state };
  }
  if (state.held > 0 && state.run > 0) {
    return { day: withFrozen(day, true), next: { ...state, held: state.held - 1, lastFrozen: day.day } };
  }
  return { day: withFrozen(day, false), next: { ...state, run: 0, sinceEarn: 0 } };
}

/** Settles `days` (oldest first, consecutive) in order from `start`: each with the state before it. */
export function settleDays(
  start: StreakState,
  days: readonly GoalDay[],
  today: LocalDay
): { settled: SettledDay[]; after: StreakState } {
  let state = start;
  const settled = days.map((d) => {
    const before = state;
    const { day, next } = settleDay(state, d, today);
    state = next;
    return { day, before };
  });
  return { settled, after: state };
}

/**
 * Every day from `from` to `today`, judged by the goal then and settled in order from no streak.
 * `from` must be on or before the first goal day for the balance to be exact; `starts` must cover
 * [from, today].
 */
export function goalTimeline(
  starts: readonly GoalActivityStart[],
  history: readonly GoalChange[],
  calendar: LocalCalendar,
  from: LocalDay,
  today: LocalDay
): SettledDay[] {
  return settleDays(streakStart(), judgeDays(starts, history, calendar, from, today), today).settled;
}

export const sameStreakState = (a: StreakState, b: StreakState): boolean =>
  a.run === b.run && a.held === b.held && a.sinceEarn === b.sinceEarn && a.lastFrozen === b.lastFrozen;
