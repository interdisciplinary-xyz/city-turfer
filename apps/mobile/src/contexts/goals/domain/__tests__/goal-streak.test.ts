/**
 * Streak freeze rules (docs/plans/streak-freeze-2027-01-02.md, Rules and Acceptance): settling the
 * days of the goal history in order.
 */
import type { GoalDay } from '../../contract';
import { deviceLocalCalendar as calendar } from '../../infrastructure/device-local-calendar';
import { addLiveMovingTime, DailyGoal, type GoalActivityStart, type GoalChange } from '../daily-goal';
import { STREAK_FREEZE } from '../daily-goal.constants';
import { goalMonths, summarizeMonth } from '../goal-months';
import { goalTimeline, settleDay, streakStart } from '../goal-streak';

const START = '2026-10-01';
const GOAL = 30;

/**
 * Days from 1 October 2026, one character each, the last one today:
 * M met (30 min), x missed (10 min), o nothing moved, - goal off.
 */
function history(spec: string, raise: Record<number, number> = {}) {
  const changes: GoalChange[] = [];
  const starts: GoalActivityStart[] = [];
  let inForce = 0;
  [...spec].forEach((c, i) => {
    const day = calendar.addDays(START, i);
    const want = c === '-' ? 0 : (raise[i] ?? GOAL);
    if (want !== inForce) {
      changes.push({ effectiveFrom: day, minutes: want, setAt: i });
      inForce = want;
    }
    const [y, m, d] = day.split('-').map(Number);
    const minutes = c === 'M' ? 30 : c === 'x' ? 10 : 0;
    if (minutes > 0) {
      starts.push({ startedAt: new Date(y, m - 1, d, 8).getTime(), movingS: minutes * 60 });
    }
  });
  const today = calendar.addDays(START, spec.length - 1);
  return { changes, starts, today };
}

const timeline = (spec: string, raise?: Record<number, number>) => {
  const h = history(spec, raise);
  return goalTimeline(h.starts, h.changes, calendar, START, h.today);
};
const frozenAt = (spec: string, raise?: Record<number, number>) =>
  timeline(spec, raise).flatMap((s, i) => (s.day.frozen ? [i] : []));
const viewOf = (spec: string, raise?: Record<number, number>) => {
  const h = history(spec, raise);
  return DailyGoal.rehydrate({ history: h.changes, offerHiddenFlag: true }).view(h.starts, calendar, h.today);
};
const M = (n: number) => 'M'.repeat(n);

describe('earning a streak freeze', () => {
  it.each([
    [7, 1, 7],
    [13, 1, 1],
    [14, 2, null],
    [21, 2, null], // the earn at the cap is lost
  ])('%i met days in a row hold %i (next in %p)', (days, held, next) => {
    expect(viewOf(M(days))).toMatchObject({ streak: days, freezesHeld: held, daysToNextFreeze: next });
  });

  it('earns on the 7th met day when that is today', () => {
    expect(viewOf(M(6) + 'o')).toMatchObject({ streak: 6, freezesHeld: 0, daysToNextFreeze: 1 });
    expect(viewOf(M(7))).toMatchObject({ streak: 7, freezesHeld: 1 });
  });

  it('counts 7 new met days after a frozen one to earn again (frozen days neither count nor reset)', () => {
    expect(frozenAt(M(7) + 'x' + M(7))).toEqual([7]);
    expect(viewOf(M(7) + 'x' + M(7))).toMatchObject({ streak: 14, freezesHeld: 1, daysToNextFreeze: 7 });
    expect(viewOf(M(5) + 'x' + M(7))).toMatchObject({ streak: 7, freezesHeld: 1, daysToNextFreeze: 7 }); // none to spend on the miss
  });
});

describe('using a streak freeze', () => {
  it('freezes one missed past day: 7 met, a miss, today met is an 8-day streak with none left', () => {
    const spec = M(7) + 'x' + 'M';
    expect(frozenAt(spec)).toEqual([7]);
    expect(viewOf(spec)).toMatchObject({ streak: 8, freezesHeld: 0, lastFrozen: '2026-10-08' });
  });

  it('freezes a day with nothing moved the same way', () => {
    expect(frozenAt(M(7) + 'oM')).toEqual([7]);
  });

  it('freezes two misses with 2 held; with 1 held the second ends the run', () => {
    expect(frozenAt(M(14) + 'xxM')).toEqual([14, 15]);
    expect(viewOf(M(14) + 'xxM')).toMatchObject({ streak: 15, freezesHeld: 0, lastFrozen: '2026-10-16' });
    expect(frozenAt(M(7) + 'xxM')).toEqual([7]);
    expect(viewOf(M(7) + 'xxM')).toMatchObject({ streak: 1, freezesHeld: 0, lastFrozen: '2026-10-08' });
  });

  it('a third miss in a row ends the run', () => {
    expect(frozenAt(M(14) + 'xxxM')).toEqual([14, 15]);
    expect(viewOf(M(14) + 'xxxM')).toMatchObject({ streak: 1, freezesHeld: 0 });
  });

  it('a goal-off day ends the run, spends nothing and keeps the freezes held', () => {
    expect(frozenAt(M(7) + '-M')).toEqual([]);
    expect(viewOf(M(7) + '-M')).toMatchObject({ streak: 1, freezesHeld: 1, daysToNextFreeze: 6 });
  });

  it('a run broken on a miss with none held keeps nothing, and later earns from 0', () => {
    expect(viewOf(M(6) + 'x' + M(3))).toMatchObject({ streak: 3, freezesHeld: 0, daysToNextFreeze: 4 });
  });

  it('freezes a day missed because the goal was raised that day', () => {
    // 30 min every day; the goal is 60 on the 8th day only.
    expect(frozenAt(M(9), { 7: 60 })).toEqual([7]);
    expect(viewOf(M(9), { 7: 60 })).toMatchObject({ streak: 8, freezesHeld: 0 });
  });

  it('spends nothing on a miss without a run: the first goal day, or the first after a goal-off day', () => {
    expect(frozenAt('xM')).toEqual([]);
    expect(frozenAt(M(7) + '-xM')).toEqual([]);
    expect(viewOf(M(7) + '-xM')).toMatchObject({ streak: 1, freezesHeld: 1 });
  });

  it('never freezes today, met or not, and spends nothing on it', () => {
    expect(frozenAt(M(7) + 'x')).toEqual([]);
    expect(viewOf(M(7) + 'x')).toMatchObject({ streak: 7, freezesHeld: 1, lastFrozen: null });
    expect(viewOf(M(7) + 'o').today.frozen).toBe(false);
  });

  it('keeps a run frozen yesterday standing while today is open', () => {
    expect(viewOf(M(7) + 'xo')).toMatchObject({ streak: 7, freezesHeld: 0, lastFrozen: '2026-10-08' });
  });

  it('a Health import filling the frozen day gives the freeze back, so a later miss is frozen instead', () => {
    const before = M(7) + 'xMxM';
    expect(frozenAt(before)).toEqual([7]);
    expect(viewOf(before)).toMatchObject({ streak: 1, freezesHeld: 0 });
    const filled = M(7) + 'MMxM'; // the 8th day met after all
    expect(frozenAt(filled)).toEqual([9]);
    expect(viewOf(filled)).toMatchObject({ streak: 10, freezesHeld: 0, lastFrozen: '2026-10-10' });
  });
});

describe('settleDay', () => {
  const day = (d: string, met: boolean, goalMinutes: number | null = 30, frozen = false): GoalDay => ({
    day: d,
    startsAt: 0,
    goalMinutes,
    movingS: met ? 1800 : 0,
    met,
    frozen,
  });

  it('clears a stale frozen flag once the day is met, and keeps the object when the flag is right', () => {
    const state = { run: 3, held: 1, sinceEarn: 3, lastFrozen: null };
    expect(settleDay(state, day('2026-10-04', true, 30, true), '2026-10-05').day.frozen).toBe(false);
    const d = day('2026-10-04', true);
    expect(settleDay(state, d, '2026-10-05').day).toBe(d);
  });

  it('starts from no run and nothing held', () => {
    expect(streakStart()).toEqual({ run: 0, held: 0, sinceEarn: 0, lastFrozen: null });
    expect(STREAK_FREEZE).toEqual({ earnEveryDays: 7, maxHeld: 2 });
  });
});

describe('months from the timeline', () => {
  it('carries the streak across a month boundary and freezes the 1st', () => {
    // All of October met (earns on the 7th and 14th, the 21st and 28th lost at the cap), 1 Nov missed.
    const t = timeline(M(31) + 'xM');
    const [nov, oct] = goalMonths(['2026-11', '2026-10'], t);
    expect(oct.before).toEqual(streakStart());
    expect(nov.before).toEqual({ run: 31, held: 2, sinceEarn: 3, lastFrozen: null });
    expect(nov.days.map((d) => [d.day, d.frozen])).toEqual([
      ['2026-11-01', true],
      ['2026-11-02', false],
    ]);
    expect(nov.summary).toMatchObject({ metDays: 1, frozenDays: 1, longestStreak: 1 });
    expect(oct.summary).toMatchObject({ metDays: 31, frozenDays: 0, longestStreak: 31 });
  });

  it('bridges a frozen day in the longest streak without counting it', () => {
    const d = (day: string, met: boolean, frozen: boolean): GoalDay => ({
      day,
      startsAt: 0,
      goalMinutes: 30,
      movingS: met ? 1800 : 0,
      met,
      frozen,
    });
    const summary = summarizeMonth([
      d('2026-10-01', true, false),
      d('2026-10-02', false, true),
      d('2026-10-03', true, false),
    ]);
    expect(summary).toMatchObject({ metDays: 1 + 1, frozenDays: 1, longestStreak: 2, goalDays: 3 });
  });
});

describe('a live recording', () => {
  // Yesterday (8 Oct) frozen, today (9 Oct) nothing yet.
  const spec = M(7) + 'xo';

  it('meeting the frozen day gives the freeze back on the card', () => {
    const view = viewOf(spec);
    expect(view.week.at(-2)?.frozen).toBe(true);
    const live = addLiveMovingTime(view, 25 * 60, new Date(2026, 9, 8, 23, 40).getTime());
    expect(live.week.at(-2)).toMatchObject({ day: '2026-10-08', met: true, frozen: false });
    expect(live).toMatchObject({ streak: 8, freezesHeld: 1, lastFrozen: null });
    expect(live.beforeWeek).toBe(view.beforeWeek);
    expect(view.week.at(-2)?.frozen).toBe(true); // the stored view is untouched
  });
});
