import { weekStartOf } from '@/shared-kernel';

import type { ActivityListItem } from '../../contract';
import { activityStats } from '../activity-stats';

const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h).getTime();
const item = (id: string, type: ActivityListItem['type'], startedAt: number, distanceM: number): ActivityListItem => ({
  id,
  type,
  name: id,
  startedAt,
  distanceM,
  movingS: distanceM, // 1 m/s keeps the arithmetic obvious
  estimatedDistanceM: 0,
  preview: [],
});

describe('activityStats', () => {
  const now = at(2026, 10, 16); // Friday

  it('starts weeks on local Monday', () => {
    expect(weekStartOf(now)).toBe(new Date(2026, 9, 12).getTime());
    expect(weekStartOf(at(2026, 10, 12, 0))).toBe(new Date(2026, 9, 12).getTime());
    expect(weekStartOf(at(2026, 10, 11, 23))).toBe(new Date(2026, 9, 5).getTime());
  });

  it('totals this week, the last 8 weeks and each type', () => {
    const s = activityStats(
      [
        item('a', 'walk', at(2026, 10, 16), 4000),
        item('b', 'cycle', at(2026, 10, 13), 6000),
        item('c', 'run', at(2026, 10, 11), 5000), // previous week (Sunday)
        item('d', 'walk', at(2026, 6, 1), 1000), // older than 8 weeks: all-time only
      ],
      now
    );
    expect(s.thisWeek).toMatchObject({ count: 2, distanceM: 10_000, movingS: 10_000 });
    expect(s.weeks).toHaveLength(8);
    expect(s.weeks[6]).toMatchObject({ count: 1, distanceM: 5000 });
    expect(s.weeks.reduce((n, w) => n + w.count, 0)).toBe(3);
    expect(s.byType.walk).toMatchObject({ count: 2, distanceM: 5000 });
    expect(s.allTime).toMatchObject({ count: 4, distanceM: 16_000 });
  });

  it('counts active days: distinct local days, on the day an activity started', () => {
    const s = activityStats(
      [
        item('a', 'walk', at(2026, 10, 16, 8), 1000),
        item('b', 'run', at(2026, 10, 16, 19), 1000), // same day: one active day
        item('c', 'cycle', at(2026, 10, 15, 23), 1000), // late evening counts on its own day
        item('d', 'walk', at(2026, 10, 16, 0), 1000), // midnight belongs to the new day
        item('e', 'walk', at(2025, 10, 16), 1000), // same date a year earlier is another day
      ],
      now
    );
    expect(s.activeDays).toBe(3);
    expect(s.allTime.distanceM).toBe(5000);
  });

  it('has no active days without activities', () => {
    expect(activityStats([], now).activeDays).toBe(0);
  });

  it('counts calendar days since the first activity, 0 on its day, across a clock change', () => {
    const s = activityStats(
      [item('b', 'run', at(2026, 10, 1), 1000), item('a', 'walk', at(2026, 9, 1, 23), 1000)],
      at(2026, 11, 2, 0) // Nov 2 00:00: Sep 1 23:00 is 62 calendar days back, past the October change
    );
    expect(s.daysSinceFirst).toBe(62);
    expect(activityStats([item('a', 'walk', at(2026, 10, 16, 6), 1000)], at(2026, 10, 16, 23)).daysSinceFirst).toBe(0);
    expect(activityStats([item('a', 'walk', at(2026, 10, 15, 23), 1000)], at(2026, 10, 16, 0)).daysSinceFirst).toBe(1);
  });

  it('has no first day without activities', () => {
    expect(activityStats([], now).daysSinceFirst).toBeNull();
  });
});
