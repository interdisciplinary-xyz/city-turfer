import type { Clock } from '@/shared-kernel';

import type { DailyGoalView, GoalHistory } from '../contract';
import type { GoalActivityStart } from '../domain/daily-goal';
import { firstDayOf, goalMonths, goalMonthsShown } from '../domain/goal-months';
import type { GoalRepository } from '../domain/goal-repository';
import { goalTimeline } from '../domain/goal-streak';
import type { LocalCalendar } from '../domain/local-calendar';

/** Port: Activities that started in [from, to) with their moving time (Activity Log's query). */
export interface GoalActivitySource {
  startsBetween(from: number, to: number): Promise<GoalActivityStart[]>;
}

export interface GoalsDeps {
  goals: GoalRepository;
  activities: GoalActivitySource;
  calendar: LocalCalendar;
  clock: Clock;
  /** After a commit: dispatch the outbox (screens refresh on its change). */
  afterCommit: () => void;
}

/**
 * The Daily goal today, the last 7 days, the streak and the freezes held, from stored Activities (no
 * live recording). One read from the first goal day (or the week's first day, when later or never
 * set): the freezes held depend on every day since, so no shorter window is exact.
 */
export class GetDailyGoal {
  constructor(private readonly d: GoalsDeps) {}
  async execute(): Promise<DailyGoalView> {
    const { calendar } = this.d;
    const today = calendar.dayOf(this.d.clock.now());
    const goal = await this.d.goals.get();
    const starts = await this.d.activities.startsBetween(
      calendar.startOf(goal.viewFrom(calendar, today)),
      calendar.startOf(calendar.addDays(today, 1))
    );
    return goal.view(starts, calendar, today);
  }
}

/**
 * The newest `limit` months of the Daily goal, back to the month it was first set, from stored
 * Activities (no live recording). One read from the first goal day (or the 1st of the oldest month
 * shown, when earlier) covers them: the days are settled from the first goal day on, so the oldest
 * month shown starts with the right streak and freezes, as the card does.
 */
export class GetGoalHistory {
  constructor(private readonly d: GoalsDeps) {}
  async execute(limit: number): Promise<GoalHistory> {
    const { calendar } = this.d;
    const today = calendar.dayOf(this.d.clock.now());
    const goal = await this.d.goals.get();
    const { months, hasOlder } = goalMonthsShown(goal.firstDay, today, limit, calendar);
    if (months.length === 0) {
      return { months: [], hasOlder };
    }
    const oldest = firstDayOf(months[months.length - 1]);
    const first = goal.firstDay;
    const from = first != null && first < oldest ? first : oldest;
    const starts = await this.d.activities.startsBetween(
      calendar.startOf(from),
      calendar.startOf(calendar.addDays(today, 1))
    );
    return { months: goalMonths(months, goalTimeline(starts, goal.history, calendar, from, today)), hasOlder };
  }
}

/** Sets the Daily goal from today on (null: off). DomainError 'goal.minutes-invalid' outside 10–180 / step 5. */
export class SetDailyGoal {
  constructor(private readonly d: GoalsDeps) {}
  async execute(minutes: number | null): Promise<void> {
    const now = this.d.clock.now();
    const goal = await this.d.goals.get();
    if (!goal.set(minutes, this.d.calendar.dayOf(now), now)) {
      return;
    }
    await this.d.goals.save(goal);
    this.d.afterCommit();
  }
}

/** Hides the "Set a daily goal" offer for good (this profile). */
export class HideGoalOffer {
  constructor(private readonly d: GoalsDeps) {}
  async execute(): Promise<void> {
    const goal = await this.d.goals.get();
    if (!goal.hideOffer(this.d.clock.now())) {
      return;
    }
    await this.d.goals.save(goal);
    this.d.afterCommit();
  }
}
