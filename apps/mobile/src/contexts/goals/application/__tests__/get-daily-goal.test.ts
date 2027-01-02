/**
 * GetDailyGoal reads Activities once, from the first goal day (the freezes held depend on every day
 * since). In-memory fakes; the SQL path is in infrastructure/__tests__/goals-sqlite.test.ts.
 */
import { DailyGoal, type GoalActivityStart, type GoalChange } from '../../domain/daily-goal';
import { deviceLocalCalendar as calendar } from '../../infrastructure/device-local-calendar';
import { GetDailyGoal } from '../use-cases';

// Local wall-clock instants (month 0-based, 2026): the same days in any machine time zone.
const at = (month: number, day: number, h = 8) => new Date(2026, month, day, h).getTime();
const nov = (day: number, h = 8) => at(10, day, h);

function setup(history: GoalChange[], metDays: number[], today = nov(20, 18)) {
  const starts: GoalActivityStart[] = metDays.map((t) => ({ startedAt: t, movingS: 30 * 60 }));
  const calls: [number, number][] = [];
  const useCase = new GetDailyGoal({
    goals: { get: async () => DailyGoal.rehydrate({ history, offerHiddenFlag: true }), save: async () => undefined },
    activities: {
      startsBetween: async (from, to) => {
        calls.push([from, to]);
        return starts.filter((s) => s.startedAt >= from && s.startedAt < to);
      },
    },
    calendar,
    clock: { now: () => today },
    afterCommit: () => undefined,
  });
  return { useCase, calls };
}

const change = (effectiveFrom: string, minutes = 30): GoalChange => ({ effectiveFrom, minutes, setAt: 0 });
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

describe('GetDailyGoal', () => {
  it('reads once, from the first goal day, and freezes a missed day of the week', async () => {
    // Goal since 1 September, met every day except the 17th; today (the 20th) met.
    const met = [...range(1, 30).map((d) => at(8, d)), ...range(1, 31).map((d) => at(9, d))];
    met.push(
      ...range(1, 20)
        .filter((d) => d !== 17)
        .map((d) => nov(d))
    );
    const { useCase, calls } = setup([change('2026-09-01')], met);
    const v = await useCase.execute();
    expect(calls).toEqual([[calendar.startOf('2026-09-01'), calendar.startOf('2026-11-21')]]);
    expect(v.week.map((d) => d.frozen)).toEqual([false, false, false, true, false, false, false]);
    expect(v.streak).toBe(80); // 81 days, the frozen 17th adds 0
    expect(v.freezesHeld).toBe(1);
    expect(v.lastFrozen).toBe('2026-11-17');
  });

  it('reads only the week when no goal was ever set', async () => {
    const { useCase, calls } = setup(
      [],
      range(1, 20).map((d) => nov(d))
    );
    const v = await useCase.execute();
    expect(calls).toEqual([[calendar.startOf('2026-11-14'), calendar.startOf('2026-11-21')]]);
    expect(v).toMatchObject({ streak: 0, freezesHeld: 0, lastFrozen: null, daysToNextFreeze: 7 });
    expect(v.beforeWeek).toEqual({ run: 0, held: 0, sinceEarn: 0, lastFrozen: null });
  });

  it('spends this week a freeze earned a month ago, though the goal was off in between', async () => {
    // Goal from 14 October, met 14–20 (the 20th earns a freeze), off from the 21st, back on the
    // 15th of November: met 15, 16, missed 17, met 18, 19; today (the 20th) not yet.
    const history = [change('2026-10-14'), change('2026-10-21', 0), change('2026-11-15')];
    const met = [...range(14, 20).map((d) => at(9, d)), ...[15, 16, 18, 19].map((d) => nov(d))];
    const { useCase, calls } = setup(history, met);
    const v = await useCase.execute();
    expect(calls).toEqual([[calendar.startOf('2026-10-14'), calendar.startOf('2026-11-21')]]);
    expect(v.beforeWeek).toEqual({ run: 0, held: 1, sinceEarn: 0, lastFrozen: null });
    expect(v.week.find((d) => d.day === '2026-11-17')?.frozen).toBe(true);
    expect(v).toMatchObject({ streak: 4, freezesHeld: 0, lastFrozen: '2026-11-17', daysToNextFreeze: 3 });
  });

  it('counts a long run back to the first goal day, holding 2 at the cap', async () => {
    const met = range(1, 31).map((d) => at(9, d));
    met.push(...range(1, 20).map((d) => nov(d)));
    const { useCase, calls } = setup([change('2026-10-05')], met);
    const v = await useCase.execute();
    expect(calls).toEqual([[calendar.startOf('2026-10-05'), calendar.startOf('2026-11-21')]]);
    expect(v.beforeWeek.run).toBe(40); // 5 October – 13 November
    expect(v).toMatchObject({ streak: 47, freezesHeld: 2, daysToNextFreeze: null });
  });

  it('does not read before the week when the goal was first set inside it', async () => {
    const { useCase, calls } = setup(
      [change('2026-11-16')],
      range(1, 20).map((d) => nov(d))
    );
    expect((await useCase.execute()).streak).toBe(5);
    expect(calls).toEqual([[calendar.startOf('2026-11-14'), calendar.startOf('2026-11-21')]]);
  });
});
