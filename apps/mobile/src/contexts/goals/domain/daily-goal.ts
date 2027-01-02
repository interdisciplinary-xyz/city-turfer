import { DomainError } from '@/shared-kernel';

import type { DailyGoalOfferHidden, DailyGoalSet, DailyGoalView, GoalDay, LocalDay, StreakState } from '../contract';
import { DAILY_GOAL_LIMITS, GOAL_WEEK_DAYS, STREAK_FREEZE } from './daily-goal.constants';
import { byDay, type GoalActivityStart, type GoalChange, goalDay, goalOn } from './goal-day';
import { goalTimeline, settleDays } from './goal-streak';
import { isLocalDay, type LocalCalendar } from './local-calendar';

/** A Daily goal in minutes: 10–180 in steps of 5. */
export class DailyGoalMinutes {
  private constructor(readonly minutes: number) {}
  static of(minutes: number): DailyGoalMinutes {
    const { min, max, step } = DAILY_GOAL_LIMITS;
    if (!Number.isInteger(minutes) || minutes < min || minutes > max || (minutes - min) % step !== 0) {
      throw new DomainError('goal.minutes-invalid', `${minutes}`);
    }
    return new DailyGoalMinutes(minutes);
  }
}

export type { GoalActivityStart, GoalChange } from './goal-day';
export { goalDay, goalOn, movingByDay } from './goal-day';

export type GoalEvent = DailyGoalSet | DailyGoalOfferHidden;

export interface DailyGoalState {
  history: GoalChange[];
  offerHiddenFlag: boolean;
}

/**
 * The card's view of a week (7 days, oldest first, last = today), settled from `beforeWeek`: the
 * days' frozen flags, the streak and the freezes. The streak is today's run once today is met;
 * until then the run at the start of today (a run ending yesterday, or frozen yesterday, stands).
 */
export function weekView(week: readonly GoalDay[], beforeWeek: StreakState, offerHidden: boolean): DailyGoalView {
  const todayDay = week[week.length - 1].day;
  const { settled, after } = settleDays(beforeWeek, week, todayDay);
  const days = settled.map((s) => s.day);
  const today = days[days.length - 1];
  const beforeToday = settled[settled.length - 1].before;
  return {
    goalMinutes: today.goalMinutes,
    offerHidden,
    today,
    week: days,
    beforeWeek,
    streak: today.met ? after.run : beforeToday.run,
    freezesHeld: after.held,
    lastFrozen: after.lastFrozen,
    daysToNextFreeze: after.held >= STREAK_FREEZE.maxHeld ? null : STREAK_FREEZE.earnEveryDays - after.sinceEarn,
  };
}

/**
 * Adds a live recording's moving time (shown on screen, never stored) to the day the recording
 * started, as a stored Activity counts: a walk started at 23:40 and still running after midnight
 * adds to yesterday, not today. The week is settled again from `beforeWeek`, so a live recording
 * that meets a frozen day gives its freeze back. A start before the week shown changes nothing.
 */
export function addLiveMovingTime(view: DailyGoalView, movingS: number, startedAt: number): DailyGoalView {
  const extra = Number.isFinite(movingS) && movingS > 0 ? movingS : 0;
  const target = [...view.week].reverse().find((d) => d.startsAt <= startedAt);
  if (extra === 0 || !target) {
    return view;
  }
  const updated = goalDay(target.day, target.startsAt, target.goalMinutes, target.movingS + extra);
  const week = view.week.map((d) => (d.day === updated.day ? updated : d));
  return weekView(week, view.beforeWeek, view.offerHidden);
}

/**
 * Aggregate: the Turfer's Daily goal, its history of changes (one per local day) and whether the
 * offer to set one was hidden.
 */
export class DailyGoal {
  private events: GoalEvent[] = [];
  private constructor(private state: DailyGoalState) {}

  static rehydrate(state: DailyGoalState): DailyGoal {
    return new DailyGoal({ history: [...state.history].sort(byDay), offerHiddenFlag: state.offerHiddenFlag });
  }

  goalOn(day: LocalDay): number | null {
    return goalOn(day, this.state.history);
  }

  /** The first day a goal was ever in force (null: never set): how far back a streak can reach. */
  get firstDay(): LocalDay | null {
    return this.state.history[0]?.effectiveFrom ?? null;
  }

  /** Every change of the goal, oldest first. */
  get history(): readonly GoalChange[] {
    return this.state.history;
  }

  /** The offer stays hidden once hidden, and once a goal was ever set (also when turned off later). */
  get offerHidden(): boolean {
    return this.state.offerHiddenFlag || this.state.history.length > 0;
  }

  /**
   * The first day `view` reads: the first goal day, or the week's first day when later (or never
   * set). The freezes held depend on every day since the first goal day.
   */
  viewFrom(calendar: LocalCalendar, today: LocalDay): LocalDay {
    const weekFirst = calendar.addDays(today, -(GOAL_WEEK_DAYS - 1));
    const first = this.firstDay;
    return first != null && first < weekFirst ? first : weekFirst;
  }

  /**
   * The last 7 days up to today with the streak and freezes, from `starts` covering
   * [viewFrom, today]: the whole goal history settled in order (goalTimeline).
   */
  view(starts: readonly GoalActivityStart[], calendar: LocalCalendar, today: LocalDay): DailyGoalView {
    const timeline = goalTimeline(starts, this.state.history, calendar, this.viewFrom(calendar, today), today);
    const week = timeline.slice(-GOAL_WEEK_DAYS);
    return weekView(
      week.map((s) => s.day),
      week[0].before,
      this.offerHidden
    );
  }

  /**
   * Sets the goal from `today` on (null: off). Past days keep the goal in force then; a second
   * change on the same day replaces the first. Returns false when nothing changed.
   */
  set(minutes: number | null, today: LocalDay, now: number): boolean {
    if (!isLocalDay(today)) {
      throw new DomainError('goal.day-invalid', today);
    }
    const next = minutes == null ? 0 : DailyGoalMinutes.of(minutes).minutes;
    if ((this.goalOn(today) ?? 0) === next) {
      return false;
    }
    const change: GoalChange = { effectiveFrom: today, minutes: next, setAt: now };
    this.state = {
      ...this.state,
      history: [...this.state.history.filter((c) => c.effectiveFrom !== today), change].sort(byDay),
    };
    this.record({ type: 'DailyGoalSet', v: 1, at: now, effectiveFrom: today, minutes: next });
    return true;
  }

  /** Hides the "Set a daily goal" offer. Returns false when it already was. */
  hideOffer(now: number): boolean {
    if (this.state.offerHiddenFlag) {
      return false;
    }
    this.state = { ...this.state, offerHiddenFlag: true };
    this.record({ type: 'DailyGoalOfferHidden', v: 1, at: now });
    return true;
  }

  pullEvents(): GoalEvent[] {
    const e = this.events;
    this.events = [];
    return e;
  }

  /** Repository only. */
  toState(): Readonly<DailyGoalState> {
    return this.state;
  }

  private record(e: GoalEvent) {
    this.events.push(e);
  }
}
