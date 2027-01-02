import { DISPLAY_CASE, DISPLAY_TRACKING, FONT_SIZE, FONT_WEIGHT, SPACE } from '@cityturfer/brand';
import { memo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { FONT_FAMILY } from '@/constants/colors';
import { useLocale, useT } from '@/i18n';
import { Card, MonthGrid, Stat } from '@/ui-kit/components';
import { formatMonth } from '@/ui-kit/format';
import { usePalette } from '@/ui-kit/theme';

import type { GoalMonth, LocalDay } from '../contract';
import { type GoalHistoryViewProps, HISTORY_PAGE_MONTHS } from './goal-card.constants';
import { localDayMs, monthCells, monthFrozenText, monthMetText, movingFigure, weekdayNames } from './goal-days';
import { useGoalHistory } from './hooks';

/**
 * The Daily goal month by month, newest first: a calendar of days and what the month adds up to.
 * As on the card, a day under the goal is a partly filled day: no red, no "missed".
 */
export function GoalHistoryView({ live }: GoalHistoryViewProps) {
  const p = usePalette();
  // Month and weekday names follow the language: re-render the list when it changes.
  const locale = useLocale();
  const [limit, setLimit] = useState(HISTORY_PAGE_MONTHS);
  const history = useGoalHistory(limit, live);
  const months = history?.months ?? [];
  // The running month ends today.
  const today = months[0]?.days.at(-1)?.day ?? '';
  return (
    <FlatList
      testID='goal-history'
      style={{ backgroundColor: p.bg }}
      contentContainerStyle={s.list}
      data={months}
      extraData={locale}
      keyExtractor={(m) => m.month}
      renderItem={({ item }) => <MonthCard month={item} today={today} />}
      onEndReached={() => {
        // Only once the months asked for are in, so a long fling asks for one page at a time.
        if (history?.hasOlder && months.length >= limit) {
          setLimit(limit + HISTORY_PAGE_MONTHS);
        }
      }}
    />
  );
}

const MonthCard = memo(function MonthCard({ month, today }: { month: GoalMonth; today: LocalDay }) {
  const p = usePalette();
  const t = useT('goals');
  const { summary } = month;
  const cells = monthCells(month, today, t);
  const time = movingFigure(summary.movingS);
  const metText = monthMetText(summary, month.days.at(-1)?.day === today, t);
  const average = movingFigure(summary.averageMovingS);
  const frozenText = monthFrozenText(summary, t);
  return (
    <Card testID={`goal-month-${month.month}`} style={s.card}>
      <View style={s.heading}>
        <Text accessibilityRole='header' style={[s.title, { color: p.text }]}>
          {formatMonth(localDayMs(`${month.month}-01`))}
        </Text>
        <Text testID={`goal-month-met-${month.month}`} style={[s.met, { color: p.muted }]}>
          {metText}
        </Text>
        {frozenText && (
          <Text testID={`goal-month-frozen-${month.month}`} style={[s.frozen, { color: p.muted }]}>
            {frozenText}
          </Text>
        )}
      </View>
      <MonthGrid weekdays={weekdayNames()} leading={cells.leading} days={cells.days} />
      <View style={s.stats}>
        <Stat label={t('month.time')} value={time.value} unit={time.unit} />
        <Stat label={t('month.average')} value={average.value} unit={average.unit} />
        <Stat
          label={t('month.streak')}
          value={String(summary.longestStreak)}
          unit={t('month.days', { count: summary.longestStreak })}
        />
      </View>
    </Card>
  );
});

const s = StyleSheet.create({
  list: { padding: SPACE.lg, gap: SPACE.lg },
  card: { gap: SPACE.lg },
  heading: { gap: SPACE.xxs },
  title: {
    fontFamily: FONT_FAMILY.display,
    fontSize: FONT_SIZE.stat,
    textTransform: DISPLAY_CASE,
    letterSpacing: DISPLAY_TRACKING,
  },
  met: { fontSize: FONT_SIZE.body, fontWeight: FONT_WEIGHT.semibold },
  frozen: { fontSize: FONT_SIZE.caption, fontWeight: FONT_WEIGHT.semibold },
  stats: { flexDirection: 'row', gap: SPACE.sm },
});
