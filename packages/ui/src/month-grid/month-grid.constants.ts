import type { ViewStyle } from 'react-native';

export type MonthGridDay = {
  /** Stable React key, e.g. the day as 'YYYY-MM-DD'. */
  key: string;
  /** Day of the month ("14"). */
  label: string;
  /** Share of the day's target done, 0…1 (clamped). */
  progress: number;
  /** Target reached: a full box with a check mark (never colour alone). */
  met: boolean;
  /** A past day a streak freeze covered: a snowflake mark and a solid `text` outline (as in DayStrip). Ignored when `met`. */
  frozen?: boolean;
  /** No target that day: a dashed outline. */
  noTarget?: boolean;
  /** Still to come: the number only, skipped by a screen reader. */
  future?: boolean;
  /** Today: the number is bold in the text colour. */
  current?: boolean;
  /** The whole day for a screen reader, units spelled out ("Saturday, November 14: 20 of 30 minutes"). */
  accessibilityLabel: string;
  testID?: string;
};

export type MonthGridProps = {
  /** Seven short weekday names in the app language, in the order of the columns. */
  weekdays: string[];
  /** Empty columns before the 1st, 0…6. */
  leading: number;
  /** Every day of the month, from the 1st. */
  days: MonthGridDay[];
  style?: ViewStyle;
  testID?: string;
};

export const DAYS_PER_WEEK = 7;
/** Height of a day's box in points. */
export const MONTH_BOX_HEIGHT = 28;
