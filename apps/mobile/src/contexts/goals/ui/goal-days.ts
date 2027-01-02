import type { T } from '@/i18n';
import type { DayStripDay, MonthGridDay } from '@/ui-kit/components';
import { formatDayMonthLong, formatWeekday, formatWeekdayShort } from '@/ui-kit/format';

import type { GoalDay, GoalMonth, GoalMonthSummary, LocalDay } from '../contract';

/** Whole minutes shown for moving seconds (rounded down: 29:59 is not yet 30). */
export const minutesOf = (movingS: number): number => Math.floor(Math.max(0, movingS) / 60);

/** Share of the goal done, 0 without a goal (the bar clamps above 1). */
export const shareOf = (d: GoalDay): number => (d.goalMinutes ? d.movingS / (d.goalMinutes * 60) : 0);

/** Midday of a local 'YYYY-MM-DD' in ms (midday: never off by a day around a DST change). */
export function localDayMs(day: LocalDay): number {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d, 12).getTime();
}

/** A day spelled out for a screen reader; a frozen day says so (the snowflake is not read). */
function dayLabel(d: GoalDay, name: string, t: T<'goals'>): string {
  const done = minutesOf(d.movingS);
  if (d.goalMinutes == null) {
    return t('dayNoGoal', { day: name, done });
  }
  if (d.frozen) {
    return t('dayFrozen', { day: name, done, goal: d.goalMinutes });
  }
  return t('dayLabel', { day: name, done, goal: d.goalMinutes, met: d.met ? 'yes' : 'no' });
}

/** The week as day-strip columns: Intl weekday names, units spelled out for a screen reader. */
export function stripDays(week: GoalDay[], t: T<'goals'>, locale?: string): DayStripDay[] {
  return week.map((d, i) => {
    const ms = localDayMs(d.day);
    const today = i === week.length - 1;
    const name = today ? t('today') : formatWeekday(ms, locale);
    return {
      key: d.day,
      label: formatWeekdayShort(ms, locale),
      progress: shareOf(d),
      met: d.met,
      frozen: d.frozen,
      noTarget: d.goalMinutes == null,
      current: today,
      accessibilityLabel: dayLabel(d, name, t),
      testID: `goal-day-${i}`,
    };
  });
}

/** Short weekday names, Monday first (5 January 2026 was a Monday). */
export const weekdayNames = (locale?: string): string[] =>
  Array.from({ length: 7 }, (_, i) => formatWeekdayShort(new Date(2026, 0, 5 + i, 12).getTime(), locale));

/** A month as calendar cells: its days so far, then the ones to come; weeks start on Monday. */
export function monthCells(
  { month, days }: GoalMonth,
  today: LocalDay,
  t: T<'goals'>,
  locale?: string
): { leading: number; days: MonthGridDay[] } {
  const [y, m] = month.split('-').map(Number);
  const leading = (new Date(y, m - 1, 1, 12).getDay() + 6) % 7;
  const length = new Date(y, m, 0, 12).getDate();
  const cells = Array.from({ length }, (_, i): MonthGridDay => {
    const key = `${month}-${String(i + 1).padStart(2, '0')}`;
    const base = { key, label: String(i + 1), testID: `goal-cell-${key}` };
    const d = days[i];
    if (!d) {
      return { ...base, progress: 0, met: false, future: true, accessibilityLabel: '' };
    }
    const name = key === today ? t('today') : formatDayMonthLong(localDayMs(key), locale);
    return {
      ...base,
      progress: shareOf(d),
      met: d.met,
      frozen: d.frozen,
      noTarget: d.goalMinutes == null,
      current: key === today,
      accessibilityLabel: dayLabel(d, name, t),
    };
  });
  return { leading, days: cells };
}

/** Moving time for a summary figure: "45 min" under an hour, else "7:20 h". Rounded down, as the card. */
export function movingFigure(movingS: number): { value: string; unit: string } {
  const minutes = minutesOf(movingS);
  return minutes < 60
    ? { value: String(minutes), unit: 'min' }
    : { value: `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`, unit: 'h' };
}

/**
 * The month's headline, never a scoreboard of misses: a month without a goal says so, the running
 * month with nothing met yet invites, a past one with nothing met states how long the goal was set.
 */
export function monthMetText(summary: GoalMonthSummary, running: boolean, t: T<'goals'>): string {
  if (summary.goalDays === 0) {
    return t('month.noGoal');
  }
  if (summary.metDays === 0) {
    return running ? t('month.fresh') : t('month.set', { total: summary.goalDays });
  }
  return t('month.met', { met: summary.metDays, total: summary.goalDays });
}

/** The month's frozen days, only when there are any (nothing at 0: never a count of misses). */
export function monthFrozenText(summary: GoalMonthSummary, t: T<'goals'>): string | null {
  return summary.frozenDays > 0 ? t('month.frozen', { count: summary.frozenDays }) : null;
}
