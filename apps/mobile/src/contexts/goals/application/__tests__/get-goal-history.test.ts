/** GetGoalHistory over in-memory fakes: which months, judged by which goal, from which read. */
import { DailyGoal, type GoalActivityStart, type GoalChange } from '../../domain/daily-goal';
import { addLiveToHistory } from '../../domain/goal-months';
import { deviceLocalCalendar as calendar } from '../../infrastructure/device-local-calendar';
import { GetGoalHistory } from '../use-cases';

// Local wall-clock instants (month 0-based, 2026): the same days in any machine time zone.
const at = (month: number, day: number, h = 8, min = 0) => new Date(2026, month, day, h, min).getTime();
const walk = (startedAt: number, minutes: number): GoalActivityStart => ({ startedAt, movingS: minutes * 60 });
const change = (effectiveFrom: string, minutes: number): GoalChange => ({ effectiveFrom, minutes, setAt: 0 });

function setup(history: GoalChange[], starts: GoalActivityStart[], now = at(11, 3, 18)) {
  const calls: [number, number][] = [];
  const useCase = new GetGoalHistory({
    goals: { get: async () => DailyGoal.rehydrate({ history, offerHiddenFlag: true }), save: async () => undefined },
    activities: {
      startsBetween: async (from, to) => {
        calls.push([from, to]);
        return starts.filter((s) => s.startedAt >= from && s.startedAt < to);
      },
    },
    calendar,
    clock: { now: () => now },
    afterCommit: () => undefined,
  });
  return { useCase, calls };
}

describe('GetGoalHistory', () => {
  it('is empty, and reads no Activities, when no goal was ever set', async () => {
    const { useCase, calls } = setup([], [walk(at(11, 1), 40)]);
    expect(await useCase.execute(6)).toEqual({ months: [], hasOlder: false });
    expect(calls).toHaveLength(0);
  });

  it('lists months newest first, back to the first goal, whole months and the running one to today', async () => {
    const { useCase, calls } = setup([change('2026-10-20', 30)], []);
    const { months, hasOlder } = await useCase.execute(6);
    expect(months.map((m) => [m.month, m.days.length])).toEqual([
      ['2026-12', 3],
      ['2026-11', 30],
      ['2026-10', 31], // the autumn clock change is in this month (its day: the clock-change test below)
    ]);
    expect(hasOlder).toBe(false);
    expect(calls).toEqual([[calendar.startOf('2026-10-01'), calendar.startOf('2026-12-04')]]);
  });

  it('stops at the limit, across a year boundary, and says older months exist', async () => {
    const { useCase } = setup([change('2025-11-30', 30)], [], at(0, 1, 9));
    const first = await useCase.execute(2);
    expect(first.months.map((m) => m.month)).toEqual(['2026-01', '2025-12']);
    expect(first.hasOlder).toBe(true);
    const all = await useCase.execute(3);
    expect(all.months.map((m) => m.month)).toEqual(['2026-01', '2025-12', '2025-11']);
    expect(all.hasOlder).toBe(false);
  });

  it('judges each day by the goal then: before it, after a change, and turned off', async () => {
    const { useCase } = setup(
      [change('2026-11-03', 30), change('2026-11-06', 60), change('2026-11-08', 0)],
      [
        walk(at(10, 1), 90), // no goal yet: counts as time, not as a met day
        walk(at(10, 3), 30),
        walk(at(10, 4), 10),
        walk(at(10, 4, 23, 50), 25), // runs past midnight: counts where it started
        walk(at(10, 5), 30),
        walk(at(10, 6), 45), // under the new goal
        walk(at(10, 7), 60),
        walk(at(10, 8), 60), // off
      ]
    );
    const november = (await useCase.execute(6)).months[1];
    expect(november.days.filter((d) => d.met).map((d) => d.day)).toEqual([
      '2026-11-03',
      '2026-11-04',
      '2026-11-05',
      '2026-11-07',
    ]);
    expect(november.summary).toEqual({
      goalDays: 5,
      metDays: 4,
      movingS: 350 * 60,
      averageMovingS: (350 * 60) / 30,
      longestStreak: 3,
    });
  });

  it('adds a live recording to the day it started and its month only', async () => {
    const { useCase } = setup([change('2026-11-01', 30)], [walk(at(11, 3), 20)]);
    const stored = await useCase.execute(6);
    const live = addLiveToHistory(stored, 15 * 60, at(11, 3, 17));
    expect(live.months[0].days[2]).toMatchObject({ movingS: 35 * 60, met: true });
    expect(live.months[0].summary).toMatchObject({ metDays: 1, movingS: 35 * 60 });
    expect(live.months[1]).toBe(stored.months[1]);
    expect(addLiveToHistory(stored, 0, at(11, 3, 17))).toBe(stored);
  });

  it('adds a live recording that crossed midnight into a new month to the day it started', async () => {
    const now = at(11, 1, 0, 10); // 00:10 on Dec 1
    const { useCase } = setup([change('2026-11-01', 30)], [walk(at(10, 29), 30)], now);
    const stored = await useCase.execute(6);
    expect(stored.months.map((m) => m.month)).toEqual(['2026-12', '2026-11']);
    const live = addLiveToHistory(stored, 40 * 60, at(10, 30, 23, 30)); // started 23:30 on Nov 30
    const nov30 = live.months[1].days.find((d) => d.day === '2026-11-30');
    expect(nov30).toMatchObject({ movingS: 40 * 60, met: true });
    expect(live.months[1].summary).toMatchObject({ metDays: 2, longestStreak: 2, movingS: 70 * 60 });
    expect(live.months[0]).toBe(stored.months[0]);
  });

  it('leaves the history alone for a live recording older than every shown day', async () => {
    const { useCase } = setup([change('2026-11-01', 30)], []);
    const stored = await useCase.execute(6);
    expect(addLiveToHistory(stored, 15 * 60, at(9, 31, 23))).toBe(stored);
  });

  it('counts activities on both sides of the autumn clock change on that day', async () => {
    const { useCase } = setup(
      [change('2026-10-01', 30)],
      [walk(at(9, 25, 0, 30), 20), walk(at(9, 25, 23, 30), 15)], // 00:30 and 23:30 on Oct 25
      at(9, 26, 12)
    );
    const { months } = await useCase.execute(6);
    const oct25 = months[0].days.find((d) => d.day === '2026-10-25');
    expect(oct25).toMatchObject({ movingS: 35 * 60, met: true });
    expect(months[0].days.find((d) => d.day === '2026-10-24')?.movingS).toBe(0);
    expect(months[0].days.find((d) => d.day === '2026-10-26')?.movingS).toBe(0);
  });
});
