// Published language of the Goals context (types only): the Daily goal.
import type { DomainEvent } from '@/shared-kernel';

/** A local calendar day of the device, 'YYYY-MM-DD'. */
export type LocalDay = string;

export interface GoalDay {
  day: LocalDay;
  /** Epoch ms of the day's local midnight. */
  startsAt: number;
  /** The goal in force that day; null: off or never set. */
  goalMinutes: number | null;
  /** Moving time (recorded + estimated) of the Activities that started that day. */
  movingS: number;
  /** movingS ≥ goalMinutes × 60; false without a goal. */
  met: boolean;
  /**
   * A past day with a goal, not met, on which a held streak freeze kept the run going (it adds 0 to
   * the streak). Never today: the day isn't over.
   */
  frozen: boolean;
}

/**
 * The streak at the start of a day, derived from the goal and Activity history (never stored).
 * Settling a day gives the state at the start of the next.
 */
export interface StreakState {
  /** Met days of the current run; frozen days keep it and add 0. */
  run: number;
  /** Streak freezes held, 0 to STREAK_FREEZE.maxHeld. */
  held: number;
  /** Met days of the run since the last earn (or its start); a freeze is earned at earnEveryDays. */
  sinceEarn: number;
  /** The latest day a freeze was used on; null: never. */
  lastFrozen: LocalDay | null;
}

export interface DailyGoalView {
  goalMinutes: number | null; // in force today; null = off or never set
  offerHidden: boolean;
  today: GoalDay;
  week: GoalDay[]; // 7 days, oldest first, last = today
  /** The streak at the start of the week's first day: a live recording re-settles the week from it. */
  beforeWeek: StreakState;
  /**
   * Met days in a row up to today, frozen days bridging (adding 0). Today joins once met; until then
   * a run ending yesterday (or frozen yesterday) still stands.
   */
  streak: number;
  /** Streak freezes held now (0 to STREAK_FREEZE.maxHeld), today's earn included. */
  freezesHeld: number;
  /** The latest day a freeze was used on; null: never. */
  lastFrozen: LocalDay | null;
  /** Met days still to go to earn the next freeze; null at the cap (nothing to earn). */
  daysToNextFreeze: number | null;
}

/** The Turfer set the Daily goal from `effectiveFrom` on (minutes 0: turned off). Saved with the change. */
export interface DailyGoalSet extends DomainEvent<'DailyGoalSet'> {
  effectiveFrom: LocalDay;
  minutes: number;
}

/** The Turfer hid the "Set a daily goal" offer. Saved with the flag. */
export type DailyGoalOfferHidden = DomainEvent<'DailyGoalOfferHidden'>;

/** A local calendar month of the device, 'YYYY-MM'. */
export type LocalMonth = string;

/** What a month adds up to, over its days so far (a running month ends today). */
export interface GoalMonthSummary {
  /** Days with a goal in force. */
  goalDays: number;
  metDays: number;
  /** Moving time of every day, with or without a goal. */
  movingS: number;
  /** movingS over all days so far. */
  averageMovingS: number;
  /** Past days a streak freeze was used on. */
  frozenDays: number;
  /** Most days in a row the goal was met, within the month; a frozen day bridges and adds 0. */
  longestStreak: number;
}

export interface GoalMonth {
  month: LocalMonth;
  /** From the 1st, oldest first; the running month ends today. */
  days: GoalDay[];
  /** The streak at the start of the month's first day. */
  before: StreakState;
  summary: GoalMonthSummary;
}

export interface GoalHistory {
  /** Newest first, back to the month the first goal was set; empty when none ever was. */
  months: GoalMonth[];
  /** Older months exist beyond the ones asked for. */
  hasOlder: boolean;
}
