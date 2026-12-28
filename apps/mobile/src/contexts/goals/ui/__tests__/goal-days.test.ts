import { translator } from '@/i18n/translator';

import type { GoalDay, GoalMonth } from '../../contract';
import { monthCells, monthMetText, movingFigure, weekdayNames } from '../goal-days';

const day = (d: string, minutes: number, goalMinutes: number | null = 30): GoalDay => ({
  day: d,
  startsAt: 0,
  goalMinutes,
  movingS: minutes * 60,
  met: goalMinutes != null && minutes >= goalMinutes,
});
const month = (m: string, days: GoalDay[]): GoalMonth => ({
  month: m,
  days,
  summary: { goalDays: 0, metDays: 0, movingS: 0, averageMovingS: 0, longestStreak: 0 },
});

describe('monthCells', () => {
  const t = translator('goals', 'en');

  it.each([
    ['2026-11', 6, 30], // the 1st is a Sunday
    ['2027-02', 0, 28], // a Monday, four full weeks
    ['2028-02', 1, 29], // a leap year
    ['2026-12', 1, 31],
  ])('lays out %s from Monday', (m, leading, length) => {
    const cells = monthCells(month(m, []), '', t);
    expect(cells.leading).toBe(leading);
    expect(cells.days).toHaveLength(length);
  });

  it('spells out days so far and leaves the rest to come', () => {
    const { days } = monthCells(
      month('2026-12', [day('2026-12-01', 20, null), day('2026-12-02', 35), day('2026-12-03', 15)]),
      '2026-12-03',
      t,
      'en-US'
    );
    expect(days[0]).toMatchObject({
      noTarget: true,
      accessibilityLabel: 'Tuesday, December 1: 20 minutes, no goal set',
    });
    expect(days[1]).toMatchObject({
      met: true,
      accessibilityLabel: 'Wednesday, December 2: 35 of 30 minutes, goal met',
    });
    expect(days[2]).toMatchObject({ current: true, progress: 0.5, accessibilityLabel: 'Today: 15 of 30 minutes' });
    expect(days[3]).toMatchObject({ label: '4', future: true });
  });
});

it('names weekdays from Monday', () => {
  expect(weekdayNames('en-US')).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
});

it('shows minutes under an hour, then hours', () => {
  expect(movingFigure(59 * 60 + 59)).toEqual({ value: '59', unit: 'min' });
  expect(movingFigure(7 * 3600 + 5 * 60)).toEqual({ value: '7:05', unit: 'h' });
});

it('words the month in English and in every Polish plural', () => {
  const en = translator('goals', 'en');
  expect([0, 1, 14].map((met) => en('month.met', { met, total: 19 }))).toEqual([
    'Goal met on 0 of 19 days',
    'Goal met on 1 of 19 days',
    'Goal met on 14 of 19 days',
  ]);
  const pl = translator('goals', 'pl');
  expect([1, 2, 14].map((met) => pl('month.met', { met, total: 19 }))).toEqual([
    'Cel osiągnięty: 1 z 19 dni',
    'Cel osiągnięty: 2 z 19 dni',
    'Cel osiągnięty: 14 z 19 dni',
  ]);
  expect(pl('month.met', { met: 1, total: 1 })).toBe('Cel osiągnięty: 1 z 1 dnia');
});

describe('monthMetText', () => {
  const summary = (goalDays: number, metDays: number) => ({
    goalDays,
    metDays,
    movingS: 0,
    averageMovingS: 0,
    longestStreak: 0,
  });

  it.each([
    ['en', 0, 0, false, 'No goal set this month'],
    ['en', 30, 0, true, 'Every day starts fresh'],
    ['en', 30, 0, false, 'Goal set on 30 days'], // never "met on 0 of 30"
    ['en', 1, 0, false, 'Goal set on 1 day'],
    ['en', 30, 12, false, 'Goal met on 12 of 30 days'],
    ['pl', 30, 0, false, 'Cel ustawiony: 30 dni'],
    ['pl', 22, 0, false, 'Cel ustawiony: 22 dni'],
    ['pl', 1, 0, false, 'Cel ustawiony: 1 dzień'],
  ] as const)('%s: %i goal days, %i met, running %s → %s', (locale, goalDays, metDays, running, text) => {
    expect(monthMetText(summary(goalDays, metDays), running, translator('goals', locale))).toBe(text);
  });
});
