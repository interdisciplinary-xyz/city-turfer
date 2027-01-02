import { ACCENT, FONT_SIZE, FONT_WEIGHT, type Palette, RADIUS, SPACE } from '@cityturfer/brand';
import { StyleSheet, Text, View } from 'react-native';

import { DAY_OUTLINE_WIDTH, FROZEN_MARK, MET_MARK } from '../day-strip/day-strip.constants';
import { usePalette } from '../theme/theme';
import { DAYS_PER_WEEK, MONTH_BOX_HEIGHT, type MonthGridDay, type MonthGridProps } from './month-grid.constants';

const clamp01 = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

/** Met: accent; frozen: `text` (the snowflake carries the state); otherwise `borderControl`. */
function outlineColor(met: boolean, frozen: boolean, p: Palette): string {
  if (met) {
    return ACCENT;
  }
  return frozen ? p.text : p.borderControl;
}

/**
 * A month as a calendar, one week per row, in DayStrip's language: each day a box filled from the
 * bottom by its share of the target, a check mark when met, a snowflake on a frozen day, a dashed outline without a target. The
 * number sits under the box, so it keeps its contrast whatever the fill. Plain Views (no SVG).
 */
export function MonthGrid({ weekdays, leading, days, style, testID }: MonthGridProps) {
  const p = usePalette();
  const cells: (MonthGridDay | null)[] = [...Array.from({ length: leading }, () => null), ...days];
  while (cells.length % DAYS_PER_WEEK !== 0) {
    cells.push(null);
  }
  const weeks = Array.from({ length: cells.length / DAYS_PER_WEEK }, (_, i) =>
    cells.slice(i * DAYS_PER_WEEK, (i + 1) * DAYS_PER_WEEK)
  );
  return (
    <View testID={testID} style={[s.grid, style]}>
      {/* Each day names itself; the column heads would only repeat. */}
      <View style={s.week} accessibilityElementsHidden importantForAccessibility='no-hide-descendants'>
        {weekdays.map((name) => (
          <Text key={name} numberOfLines={1} style={[s.label, s.cell, s.quiet, { color: p.muted }]}>
            {name}
          </Text>
        ))}
      </View>
      {weeks.map((week, row) => (
        <View key={row} style={s.week}>
          {week.map((d, column) => (d ? <Day key={d.key} day={d} /> : <View key={column} style={s.cell} />))}
        </View>
      ))}
    </View>
  );
}

function Day({ day: d }: { day: MonthGridDay }) {
  const p = usePalette();
  if (d.future) {
    return (
      <View
        testID={d.testID}
        accessibilityElementsHidden
        importantForAccessibility='no-hide-descendants'
        style={s.cell}
      >
        <View style={[s.box, s.blank]} />
        <Text style={[s.label, s.quiet, { color: p.muted }]}>{d.label}</Text>
      </View>
    );
  }
  const share = d.met ? 1 : clamp01(d.progress);
  const frozen = !d.met && d.frozen === true;
  return (
    <View testID={d.testID} accessible accessibilityLabel={d.accessibilityLabel} style={s.cell}>
      <View
        style={[
          s.box,
          { borderColor: outlineColor(d.met, frozen, p), borderStyle: d.noTarget && !frozen ? 'dashed' : 'solid' },
        ]}
      >
        {share > 0 ? <View style={[s.fill, { height: `${share * 100}%` }]} /> : null}
        {d.met ? <Text style={[s.mark, { color: p.onAccent }]}>{MET_MARK}</Text> : null}
        {frozen ? <Text style={[s.mark, { color: p.text }]}>{FROZEN_MARK}</Text> : null}
      </View>
      <Text style={[s.label, d.current ? [s.current, { color: p.text }] : [s.quiet, { color: p.muted }]]}>
        {d.label}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  grid: { gap: SPACE.sm },
  week: { flexDirection: 'row', gap: SPACE.xs },
  cell: { flex: 1, gap: SPACE.xxs },
  box: {
    height: MONTH_BOX_HEIGHT,
    borderRadius: RADIUS.sm,
    borderWidth: DAY_OUTLINE_WIDTH,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blank: { borderColor: 'transparent' },
  fill: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: ACCENT },
  mark: { fontSize: FONT_SIZE.unit, fontWeight: FONT_WEIGHT.black },
  label: { textAlign: 'center', fontSize: FONT_SIZE.label },
  quiet: { fontWeight: FONT_WEIGHT.semibold },
  current: { fontWeight: FONT_WEIGHT.heavy },
});
