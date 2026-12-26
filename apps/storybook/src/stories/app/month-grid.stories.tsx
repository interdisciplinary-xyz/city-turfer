import { Card, MonthGrid, type MonthGridDay } from '@cityturfer/ui';
import type { Meta, StoryObj } from '@storybook/react-native-web-vite';

const MINUTES = [35, 12, 0, 48, 30, 5, 18, 31, 33, 40, 0, 22, 30, 36, 8, 30, 45, 0, 20];

/** The 1st is a Sunday. */
const LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** November 2026 against a 30-minute goal: today is the 19th, the goal was set on `from`. */
const november = (from: number): MonthGridDay[] =>
  Array.from({ length: 30 }, (_, i) => {
    const done = MINUTES[i] ?? 0;
    const noTarget = i + 1 < from;
    const met = !noTarget && done >= 30;
    return {
      key: `2026-11-${i + 1}`,
      label: String(i + 1),
      progress: noTarget ? 0 : done / 30,
      met,
      noTarget,
      future: i >= MINUTES.length,
      current: i === MINUTES.length - 1,
      accessibilityLabel: noTarget
        ? `${LONG[i % 7]}, November ${i + 1}: ${done} minutes, no goal set`
        : `${LONG[i % 7]}, November ${i + 1}: ${done} of 30 minutes${met ? ', goal met' : ''}`,
    };
  });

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
          'A month of the daily goal as a calendar, in the language of DayStrip: a box per day filled by its share of that day’s goal, a check mark when met, a dashed outline without a goal. Days to come show their number only. Each day so far is one element for a screen reader.',
      },
    },
  },
} satisfies Meta<typeof MonthGrid>;

export default meta;

export const Default: StoryObj<typeof meta> = {};

/** Goal set on the 10th: the days before it have no goal. */
export const NewGoal: StoryObj<typeof meta> = { args: { days: november(10) } };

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
