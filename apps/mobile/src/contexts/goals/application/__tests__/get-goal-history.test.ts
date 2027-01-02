/** GetGoalHistory over in-memory fakes: which months, judged by which goal, from which read. */
import { DailyGoal, type GoalActivityStart, type GoalChange } from '../../domain/daily-goal';
import { addLiveToHistory } from '../../domain/goal-months';
import { deviceLocalCalendar as calendar } from '../../infrastructure/device-local-calendar';
import { GetDailyGoal, GetGoalHistory, type GoalsDeps } from '../use-cases';

// Local wall-clock instants (month 0-based, 2026): the same days in any machine time zone.
const at = (month: number, day: number, h = 8, min = 0) => new Date(2026, month, day, h, min).getTime();
const walk = (startedAt: number, minutes: number): GoalActivityStart => ({ startedAt, movingS: minutes * 60 });
const change = (effectiveFrom: string, minutes: number): GoalChange => ({ effectiveFrom, minutes, setAt: 0 });

function setup(history: GoalChange[], starts: GoalActivityStart[], now = at(11, 3, 18)) {
  const calls: [number, number][] = [];
  const deps: GoalsDeps = {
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
  };
  return { useCase: new GetGoalHistory(deps), card: new GetDailyGoal(deps), calls };
}

const daysOf = (n: number, from: number, month: number, minutes = 30) =>
  Array.from({ length: n }, (_, i) => walk(at(month, from + i), minutes));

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
      frozenDays: 0,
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
    // December's days look the same, but the run it starts with now reaches through 30 November.
    expect(live.months[0].days).toEqual(stored.months[0].days);
    expect(stored.months[0].before.run).toBe(0);
    expect(live.months[0].before.run).toBe(2);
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

  it('reads once from the first goal day when the limit cuts older months, so the oldest shown starts right', async () => {
    // Goal from 20 October, met every day to 3 December.
    const starts = [...daysOf(12, 20, 9), ...daysOf(30, 1, 10), ...daysOf(3, 1, 11)];
    const { useCase, calls } = setup([change('2026-10-20', 30)], starts);
    const { months, hasOlder } = await useCase.execute(2);
    expect(months.map((m) => m.month)).toEqual(['2026-12', '2026-11']);
    expect(hasOlder).toBe(true);
    expect(calls).toEqual([[calendar.startOf('2026-10-20'), calendar.startOf('2026-12-04')]]);
    expect(months[1].before).toEqual({ run: 12, held: 1, sinceEarn: 5, lastFrozen: null });
    expect(months[0].before).toMatchObject({ run: 42, held: 2 });
  });

  it("settles the card's week and the calendar's last 7 days the same way", async () => {
    // Goal from 1 November: met to the 20th, missed 21st–23rd (two frozen, the third ends the run),
    // met 24th–30th (7 days: earns one), a miss on 1 December (frozen), met since; today the 3rd.
    const starts = [...daysOf(20, 1, 10), ...daysOf(7, 24, 10), walk(at(11, 2), 30), walk(at(11, 3), 30)];
    const { useCase, card } = setup([change('2026-11-01', 30)], starts);
    const view = await card.execute();
    const { months } = await useCase.execute(6);
    const lastSeven = months
      .flatMap((m) => [...m.days].reverse())
      .slice(0, 7)
      .reverse();
    expect(view.week).toEqual(lastSeven);
    expect(months[1].days.filter((d) => d.frozen).map((d) => d.day)).toEqual(['2026-11-21', '2026-11-22']);
    expect(months[1].summary).toMatchObject({ frozenDays: 2, longestStreak: 20 });
    expect(view.week.map((d) => d.frozen)).toEqual([false, false, false, false, true, false, false]);
    expect(view).toMatchObject({ streak: 9, freezesHeld: 0, lastFrozen: '2026-12-01' });
  });

  it('a live recording that meets a frozen day re-settles its month and the newer ones only', async () => {
    // Goal from 1 October, met every day to 29 November; 30 November missed (frozen); today 3 December.
    const starts = [...daysOf(31, 1, 9), ...daysOf(29, 1, 10), ...daysOf(3, 1, 11)];
    const { useCase } = setup([change('2026-10-01', 30)], starts);
    const stored = await useCase.execute(6);
    expect(stored.months[1].days.at(-1)).toMatchObject({ day: '2026-11-30', frozen: true });
    expect(stored.months[0].before.held).toBe(1);
    const live = addLiveToHistory(stored, 30 * 60, at(10, 30, 23, 30)); // started 23:30 on 30 November
    expect(live.months[1].days.at(-1)).toMatchObject({ day: '2026-11-30', met: true, frozen: false });
    expect(live.months[1].summary).toMatchObject({ frozenDays: 0, longestStreak: 30 });
    expect(live.months[0].before).toMatchObject({ run: 61, held: 2 });
    expect(live.months[2]).toBe(stored.months[2]);
  });
});
