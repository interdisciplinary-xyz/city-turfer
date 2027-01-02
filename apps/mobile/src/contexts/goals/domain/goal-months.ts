import type { GoalDay, GoalHistory, GoalMonth, GoalMonthSummary, LocalDay, LocalMonth } from '../contract';
import { goalDay } from './goal-day';
import { sameStreakState, settleDays, type SettledDay, streakStart } from './goal-streak';
import type { LocalCalendar } from './local-calendar';

export const monthOf = (day: LocalDay): LocalMonth => day.slice(0, 7);
export const firstDayOf = (month: LocalMonth): LocalDay => `${month}-01`;

/**
 * The months to show, newest first: from today's back to the month of `firstGoalDay`, at most
 * `limit`.
 */
export function goalMonthsShown(
  firstGoalDay: LocalDay | null,
  today: LocalDay,
  limit: number,
  calendar: LocalCalendar
): { months: LocalMonth[]; hasOlder: boolean } {
  const months: LocalMonth[] = [];
  if (firstGoalDay == null) {
    return { months, hasOlder: false };
  }
  const oldest = monthOf(firstGoalDay);
  let month = monthOf(today);
  while (month >= oldest && months.length < limit) {
    months.push(month);
    month = monthOf(calendar.addDays(firstDayOf(month), -1));
  }
  return { months, hasOlder: month >= oldest };
}

/** A month's figures; a frozen day bridges the longest streak and adds 0 to it. */
export function summarizeMonth(days: readonly GoalDay[]): GoalMonthSummary {
  let goalDays = 0;
  let metDays = 0;
  let frozenDays = 0;
  let movingS = 0;
  let longestStreak = 0;
  let run = 0;
  for (const d of days) {
    goalDays += d.goalMinutes == null ? 0 : 1;
    metDays += d.met ? 1 : 0;
    frozenDays += d.frozen ? 1 : 0;
    movingS += d.movingS;
    run = d.met ? run + 1 : d.frozen ? run : 0;
    longestStreak = Math.max(longestStreak, run);
  }
  return {
    goalDays,
    metDays,
    frozenDays,
    movingS,
    averageMovingS: days.length > 0 ? movingS / days.length : 0,
    longestStreak,
  };
}

/**
 * The months asked for (any order), cut from `timeline` (goalTimeline up to today, starting on or
 * before the 1st of the oldest month): each month's days from the 1st, the state before it and its
 * summary. So the calendar and the card settle the same days the same way.
 */
export function goalMonths(months: readonly LocalMonth[], timeline: readonly SettledDay[]): GoalMonth[] {
  const byMonth = new Map<LocalMonth, SettledDay[]>();
  for (const s of timeline) {
    const m = monthOf(s.day.day);
    const list = byMonth.get(m);
    if (list) {
      list.push(s);
    } else {
      byMonth.set(m, [s]);
    }
  }
  return months.map((month) => {
    const settled = byMonth.get(month) ?? [];
    const days = settled.map((s) => s.day);
    return { month, days, before: settled[0]?.before ?? streakStart(), summary: summarizeMonth(days) };
  });
}

/**
 * Adds a live recording's moving time to the day it started, as addLiveMovingTime does for the
 * card, so both screens show the same minutes and freezes. The touched month and every newer one
 * are settled again from the touched month's `before`; older months, and newer ones that come out
 * the same, keep their identity.
 */
export function addLiveToHistory(history: GoalHistory, movingS: number, startedAt: number): GoalHistory {
  const newestFirst = history.months.flatMap((m) => [...m.days].reverse());
  const target = newestFirst.find((d) => d.startsAt <= startedAt);
  if (!Number.isFinite(movingS) || movingS <= 0 || !target) {
    return history;
  }
  const updated = goalDay(target.day, target.startsAt, target.goalMinutes, target.movingS + movingS);
  const touched = history.months.findIndex((m) => m.month === monthOf(updated.day));
  const today = newestFirst[0].day;
  const months = [...history.months];
  let state = months[touched].before;
  for (let i = touched; i >= 0; i--) {
    const old = months[i];
    const input = i === touched ? old.days.map((d) => (d.day === updated.day ? updated : d)) : old.days;
    const { settled, after } = settleDays(state, input, today);
    const days = settled.map((s) => s.day);
    const same = i !== touched && sameStreakState(state, old.before) && days.every((d, k) => d === old.days[k]);
    months[i] = same ? old : { month: old.month, days, before: state, summary: summarizeMonth(days) };
    state = after;
  }
  return { ...history, months };
}
