import type { GoalDay, GoalHistory, GoalMonth, GoalMonthSummary, LocalDay, LocalMonth } from '../contract';
import { type GoalActivityStart, type GoalChange, goalDay, goalOn, movingByDay } from './daily-goal';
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

export function summarizeMonth(days: readonly GoalDay[]): GoalMonthSummary {
  let goalDays = 0;
  let metDays = 0;
  let movingS = 0;
  let longestStreak = 0;
  let run = 0;
  for (const d of days) {
    goalDays += d.goalMinutes == null ? 0 : 1;
    metDays += d.met ? 1 : 0;
    movingS += d.movingS;
    run = d.met ? run + 1 : 0;
    longestStreak = Math.max(longestStreak, run);
  }
  return { goalDays, metDays, movingS, averageMovingS: days.length > 0 ? movingS / days.length : 0, longestStreak };
}

/** Each month's days up to `today`, judged by the goal in force on the day (as goalDays does). */
export function goalMonths(
  months: readonly LocalMonth[],
  starts: readonly GoalActivityStart[],
  history: readonly GoalChange[],
  calendar: LocalCalendar,
  today: LocalDay
): GoalMonth[] {
  const moving = movingByDay(starts, calendar);
  return months.map((month) => {
    const days: GoalDay[] = [];
    for (let day = firstDayOf(month); monthOf(day) === month && day <= today; day = calendar.addDays(day, 1)) {
      days.push(goalDay(day, calendar.startOf(day), goalOn(day, history), moving.get(day) ?? 0));
    }
    return { month, days, summary: summarizeMonth(days) };
  });
}

/**
 * Adds a live recording's moving time to the day it started, as addLiveMovingTime does for the
 * card, so both screens show the same minutes. Months it does not touch keep their identity.
 */
export function addLiveToHistory(history: GoalHistory, movingS: number, startedAt: number): GoalHistory {
  const newestFirst = history.months.flatMap((m) => [...m.days].reverse());
  const target = newestFirst.find((d) => d.startsAt <= startedAt);
  if (!Number.isFinite(movingS) || movingS <= 0 || !target) {
    return history;
  }
  const updated = goalDay(target.day, target.startsAt, target.goalMinutes, target.movingS + movingS);
  const months = history.months.map((m) => {
    if (m.month !== monthOf(updated.day)) {
      return m;
    }
    const days = m.days.map((d) => (d.day === updated.day ? updated : d));
    return { ...m, days, summary: summarizeMonth(days) };
  });
  return { ...history, months };
}
