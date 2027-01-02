import { FONT_SIZE } from '@cityturfer/brand';

import type { DailyGoalView } from '../contract';

export type GoalCardProps = {
  view: DailyGoalView;
  /** Open the editor from the offer. */
  onSet: () => void;
  /** Hide the offer for good. */
  onHide: () => void;
  /** Open the editor from the progress card. */
  onChange: () => void;
  /** Open the calendar of months from the progress card. */
  onOpenHistory: () => void;
  /** Open the streak freeze info sheet (the freeze count or "What's a freeze?"). */
  onOpenFreezes: () => void;
};

export type GoalFreezeInfoProps = {
  /** The recording in progress, counted on screen as the card counts it; null when none. */
  live: { movingS: number; startedAt: number } | null;
  /** Got it, or the header's Close: close the sheet. */
  onDone: () => void;
};

export type GoalHistoryViewProps = {
  /** The recording in progress, counted on screen; null when none. */
  live: { movingS: number; startedAt: number } | null;
};

export type GoalEditorProps = {
  /** Saved or turned off: close the editor. */
  onDone: () => void;
};

/** How many months the calendar reads at first, and adds each time its end is reached. */
export const HISTORY_PAGE_MONTHS = 6;
/** Past midnight by this much before the card rolls over (timers can fire a hair early). */
export const MIDNIGHT_SLACK_MS = 1000;
/** Smallest touch target of the stepper buttons, in points (map-chip rule is 44; this is the main control). */
export const STEPPER_BUTTON_SIZE = 64;
/** Streak flame while a streak runs, in points (sits beside the stat-size day count). */
export const STREAK_FLAME_SIZE = 34;
/** Unlit flame with no streak yet: quieter, the size of the card title. */
export const STREAK_FLAME_IDLE_SIZE = FONT_SIZE.lead;
/** Snowflake beside the freeze count, in points (the size of the count's text). */
export const FREEZE_SYMBOL_SIZE = FONT_SIZE.body;
/** Snowflake heading the freeze info sheet, in points. */
export const FREEZE_INFO_SYMBOL_SIZE = 40;
/** Smallest touch target of the card's freeze count and link, in points. */
export const FREEZE_TARGET_SIZE = 44;
