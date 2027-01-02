import { FONT_SIZE, FONT_WEIGHT, SPACE } from '@cityturfer/brand';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ACCENT } from '@/constants/colors';
import { useT } from '@/i18n';
import { Button } from '@/ui-kit/components';
import { FreezeSymbol } from '@/ui-kit/symbol';
import { usePalette } from '@/ui-kit/theme';

import { STREAK_FREEZE } from '../index';
import { FREEZE_INFO_SYMBOL_SIZE, type GoalFreezeInfoProps } from './goal-card.constants';
import { useDailyGoal } from './hooks';

/**
 * What a streak freeze is (modal `/goal-freezes`, opened from the card's freeze count or "What's a
 * freeze?"): how one is earned, that it is used by itself, that a day with the goal off ends the
 * streak, and how far the next one is. Plain facts, no warning: held freezes are never a threat.
 */
export function GoalFreezeInfo({ live, onDone }: GoalFreezeInfoProps) {
  const p = usePalette();
  const t = useT('goals');
  const view = useDailyGoal(live);
  if (!view) {
    return (
      <View style={s.loading}>
        <ActivityIndicator color={ACCENT} />
      </View>
    );
  }
  const next = view.daysToNextFreeze;
  return (
    <ScrollView testID='goal-freeze-info' contentContainerStyle={s.screen}>
      <View style={s.symbol}>
        <FreezeSymbol size={FREEZE_INFO_SYMBOL_SIZE} color={p.text} />
      </View>
      <Text style={[s.body, { color: p.text }]}>
        {t('freeze.earn', { days: STREAK_FREEZE.earnEveryDays, max: STREAK_FREEZE.maxHeld })}
      </Text>
      <Text style={[s.body, { color: p.text }]}>{t('freeze.use')}</Text>
      <Text style={[s.body, { color: p.text }]}>{t('freeze.off')}</Text>
      <Text testID='goal-freeze-progress' style={[s.progress, { color: p.text }]}>
        {next == null ? t('freeze.full', { max: STREAK_FREEZE.maxHeld }) : t('freeze.next', { count: next })}
      </Text>
      <Button testID='goal-freeze-close' label={t('freeze.close')} onPress={onDone} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  screen: { padding: SPACE.lg, paddingTop: SPACE.xxl, gap: SPACE.lg },
  symbol: { alignItems: 'center' },
  body: { fontSize: FONT_SIZE.body, lineHeight: FONT_SIZE.body * 1.4 },
  progress: { fontSize: FONT_SIZE.lead, fontWeight: FONT_WEIGHT.bold },
});
