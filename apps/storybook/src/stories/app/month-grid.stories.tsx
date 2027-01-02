import { Card, MonthGrid, type MonthGridDay } from '@cityturfer/ui';
import type { Meta, StoryObj } from '@storybook/react-native-web-vite';

const MINUTES = [35, 12, 0, 48, 30, 5, 18, 31, 33, 40, 0, 22, 30, 36, 8, 30, 45, 0, 20];

/** The 1st is a Sunday. */
const LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** November 2026 against a 30-minute goal: today is the 19th, the goal was set on `from`; `frozen` = days of the month a streak freeze covered. */
const november = (from: number, frozenDays: number[] = []): MonthGridDay[] =>
  Array.from({ length: 30 }, (_, i) => {
    const done = MINUTES[i] ?? 0;
    const noTarget = i + 1 < from;
    const met = !noTarget && done >= 30;
    const frozen = !met && !noTarget && frozenDays.includes(i + 1);
    return {
      key: `2026-11-${i + 1}`,
      label: String(i + 1),
      progress: noTarget ? 0 : done / 30,
      met,
      frozen,
      noTarget,
      future: i >= MINUTES.length,
      current: i === MINUTES.length - 1,
      accessibilityLabel: label(i, done, noTarget, met, frozen),
    };
  });

const label = (i: number, done: number, noTarget: boolean, met: boolean, frozen: boolean) => {
  const day = `${LONG[i % 7]}, November ${i + 1}`;
  if (noTarget) {
    return `${day}: ${done} minutes, no goal set`;
  }
  if (frozen) {
    return `${day}: ${done} of 30 minutes, frozen, streak kept`;
  }
  return `${day}: ${done} of 30 minutes${met ? ', goal met' : ''}`;
};

const meta = {
  title: 'App/MonthGrid',
  component: MonthGrid,
  args: {
    weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    leading: 6,
    days: november(1),
    style: { maxWidth: 360 },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A month of the daily goal as a calendar, in the language of DayStrip: a box per day filled by its share of that day’s goal, a check mark when met, a snowflake on a day a streak freeze covered (solid `text` outline), a dashed outline without a goal. Days to come show their number only. Each day so far is one element for a screen reader.',
      },
    },
  },
} satisfies Meta<typeof MonthGrid>;

export default meta;

export const Default: StoryObj<typeof meta> = {};

/** Goal set on the 10th: the days before it have no goal. */
export const NewGoal: StoryObj<typeof meta> = { args: { days: november(10) } };

/** The 11th and 15th missed and covered by streak freezes: a snowflake each, the streak carries on. */
export const Frozen: StoryObj<typeof meta> = { args: { days: november(1, [11, 15]) } };

/** In Polish: weekday names come from Intl in the app. */
export const Polish: StoryObj<typeof meta> = {
  args: { weekdays: ['pon.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.', 'niedz.'] },
};

/** On a card, as in the calendar of months. */
export const InACard: StoryObj<typeof meta> = {
  render: (args) => (
    <Card style={{ maxWidth: 360 }}>
      <MonthGrid {...args} style={undefined} />
    </Card>
  ),
};
