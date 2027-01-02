import { ACCENT, DARK, LIGHT, ON_ACCENT, ON_LIGHT, RAMP, TIER_LABEL, TYPE_COLOR } from '@cityturfer/brand';
import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import {
  ActivityRow,
  Badge,
  Button,
  Card,
  DayStrip,
  type DayStripDay,
  MonthGrid,
  type MonthGridDay,
  ProgressBar,
  Stat,
  ThemeProvider,
  tint,
  TurfLegend,
  usePalette,
} from '../index';

function render(element: ReactElement): ReactTestRenderer {
  let tree: ReactTestRenderer | undefined;
  act(() => {
    tree = create(element);
  });
  return tree!;
}

const flat = (style: unknown) => StyleSheet.flatten(style as never) as Record<string, unknown>;

/** The native view carrying a testID (not the composite component that received the prop). */
function host(tree: ReactTestRenderer, testID: string): ReactTestInstance {
  return tree.root.find((n) => typeof n.type === 'string' && n.props.testID === testID);
}

/** The innermost element taking `onPress`: React Native's Pressable inside our component. */
function pressable(tree: ReactTestRenderer): ReactTestInstance {
  return tree.root.findAll((n) => typeof n.props.onPress === 'function').at(-1)!;
}

describe('theme', () => {
  function Probe() {
    return <Text>{usePalette().bg}</Text>;
  }

  it('follows the device scheme without a provider (light in tests)', () => {
    expect(render(<Probe />).root.findByType(Text).props.children).toBe(LIGHT.bg);
  });

  it('lets a ThemeProvider force a scheme', () => {
    const tree = render(
      <ThemeProvider scheme='dark'>
        <Probe />
      </ThemeProvider>
    );
    expect(tree.root.findByType(Text).props.children).toBe(DARK.bg);
  });
});

describe('Button', () => {
  it('calls onPress and, on dark (the app), keeps the accent fill with a white label', () => {
    const onPress = jest.fn();
    const tree = render(
      <ThemeProvider scheme='dark'>
        <Button label='Start' onPress={onPress} testID='go' />
      </ThemeProvider>
    );
    act(() => pressable(tree).props.onPress());
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(flat(host(tree, 'go').props.style).backgroundColor).toBe(ACCENT);
    expect(flat(tree.root.findByType(Text).props.style).color).toBe(ON_ACCENT);
    expect(ON_ACCENT).toBe('#FFFFFF');
  });

  it('on light keeps the same pink fill with a night label (AA)', () => {
    const tree = render(
      <ThemeProvider scheme='light'>
        <Button label='Start' onPress={() => {}} testID='go' />
      </ThemeProvider>
    );
    expect(flat(host(tree, 'go').props.style).backgroundColor).toBe(ACCENT);
    expect(flat(tree.root.findByType(Text).props.style).color).toBe(ON_LIGHT);
  });

  it('lets an explicit textColor win in either scheme', () => {
    const tree = render(
      <ThemeProvider scheme='light'>
        <Button label='Ride' onPress={() => {}} color={TYPE_COLOR.cycle} textColor={DARK.bg} />
      </ThemeProvider>
    );
    expect(flat(tree.root.findByType(Text).props.style).color).toBe(DARK.bg);
  });

  it('is disabled and shows no label while busy', () => {
    const tree = render(<Button label='Saving' onPress={() => {}} busy testID='b' />);
    expect(pressable(tree).props.disabled).toBe(true);
    expect(host(tree, 'b').props.accessibilityState).toEqual({ disabled: true, busy: true });
    expect(tree.root.findAllByType(Text)).toHaveLength(0);
  });
});

describe('Stat', () => {
  it('reads value and unit to screen readers and grows when big', () => {
    const tree = render(<Stat label='Distance' value='5.02' unit='km' big testID='d' />);
    const stat = host(tree, 'd');
    expect(stat.props.accessibilityLabel).toBe('Distance 5.02 km');
    expect(flat(tree.root.findAllByType(Text)[0].props.style).fontSize).toBe(52);
  });
});

describe('Card', () => {
  it('uses the theme card colour', () => {
    const tree = render(
      <ThemeProvider scheme='dark'>
        <Card testID='c'>
          <View />
        </Card>
      </ThemeProvider>
    );
    expect(flat(host(tree, 'c').props.style).backgroundColor).toBe(DARK.card);
  });

  it('uses the light card colour on light', () => {
    const tree = render(
      <ThemeProvider scheme='light'>
        <Card testID='c'>
          <View />
        </Card>
      </ThemeProvider>
    );
    expect(flat(host(tree, 'c').props.style).backgroundColor).toBe(LIGHT.card);
  });
});

describe('Badge', () => {
  it('draws a circle of the given size with the glyph at half its size', () => {
    const tree = render(<Badge glyph='🏃' tint={tint(TYPE_COLOR.run)} size={52} testID='b' />);
    const style = flat(host(tree, 'b').props.style);
    expect(style).toMatchObject({ width: 52, height: 52, borderRadius: 26, backgroundColor: '#FF8A3D22' });
    expect(flat(tree.root.findByType(Text).props.style).fontSize).toBe(26);
  });
});

describe('ActivityRow', () => {
  it('shows the formatted strings and opens on press', () => {
    const onPress = jest.fn();
    const tree = render(
      <ActivityRow
        type='walk'
        glyph='🚶'
        title='Morning walk'
        subtitle='Mon 19 Oct'
        value='≈ 3.10 km'
        detail='41:02 · 13:14/km'
        accessibilityLabel='Morning walk, Mon 19 Oct, about 3.10 km'
        onPress={onPress}
        testID='row'
      />
    );
    const texts = tree.root.findAllByType(Text).map((t) => t.props.children);
    expect(texts).toEqual(['🚶', 'Morning walk', 'Mon 19 Oct', '≈ 3.10 km', '41:02 · 13:14/km']);
    act(() => pressable(tree).props.onPress());
    expect(onPress).toHaveBeenCalled();
  });

  function badgeFill(scheme: 'dark' | 'light') {
    const tree = render(
      <ThemeProvider scheme={scheme}>
        <ActivityRow
          type='run'
          glyph='🏃'
          title='Run'
          subtitle='Sun'
          value='5 km'
          detail='28:14'
          accessibilityLabel='Run'
          onPress={() => {}}
        />
      </ThemeProvider>
    );
    return tree.root
      .findAllByType(View)
      .map((v) => flat(v.props.style).width === 44 && flat(v.props.style).backgroundColor)
      .find(Boolean);
  }

  it('tints the badge with the activity colour on dark (the app, unchanged)', () => {
    expect(badgeFill('dark')).toBe(tint(TYPE_COLOR.run));
  });

  it('tints the badge with the light graphic variant on light', () => {
    expect(badgeFill('light')).toBe(tint(LIGHT.runGraphic));
  });
});

describe('TurfLegend', () => {
  it('steps through the Ramp from weakest to strongest', () => {
    const tree = render(<TurfLegend testID='legend' />);
    const legend = host(tree, 'legend');
    expect(legend.props.accessibilityLabel).toBe(
      'Turf strength: Faint, Glowing, Strong, Blazing, from weakest to strongest'
    );
    const fills = tree.root
      .findAllByType(View)
      .map((v) => flat(v.props.style).backgroundColor)
      .filter((c) => (RAMP as readonly unknown[]).includes(c));
    expect(fills).toEqual([...RAMP]);
    expect(tree.root.findAllByType(Text).map((t) => t.props.children)).toEqual([
      'Turf strength',
      ...Object.values(TIER_LABEL),
    ]);
  });

  it('takes a translated screen-reader sentence', () => {
    const label = 'Siła terytorium: Blade, Świecące, Mocne, Płonące, od najsłabszego do najmocniejszego';
    const tree = render(<TurfLegend testID='legend' accessibilityLabel={label} />);
    expect(host(tree, 'legend').props.accessibilityLabel).toBe(label);
  });

  it('shows only the swatches when compact', () => {
    expect(render(<TurfLegend compact />).root.findAllByType(Text)).toHaveLength(0);
  });
});

describe('ProgressBar', () => {
  it('fills its share in the accent on a border track and reports the percentage', () => {
    const tree = render(
      <ThemeProvider scheme='dark'>
        <ProgressBar progress={0.25} accessibilityLabel='5 of 20 minutes today' testID='bar' />
      </ThemeProvider>
    );
    const bar = host(tree, 'bar');
    expect(bar.props.accessibilityRole).toBe('progressbar');
    expect(bar.props.accessibilityLabel).toBe('5 of 20 minutes today');
    expect(bar.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 25 });
    expect(flat(bar.props.style).backgroundColor).toBe(DARK.border);
    const fill = bar.findByType(View);
    expect(flat(fill.props.style)).toMatchObject({ width: '25%', backgroundColor: ACCENT });
  });

  it('clamps over-target and invalid values', () => {
    const over = render(<ProgressBar progress={1.8} testID='bar' />);
    expect(host(over, 'bar').props.accessibilityValue.now).toBe(100);
    const nan = render(<ProgressBar progress={Number.NaN} testID='bar' />);
    expect(host(nan, 'bar').props.accessibilityValue.now).toBe(0);
  });
});

describe('DayStrip', () => {
  const day = (i: number, over: Partial<DayStripDay> = {}): DayStripDay => ({
    key: `d${i}`,
    label: `D${i}`,
    progress: 0,
    met: false,
    accessibilityLabel: `Day ${i}`,
    testID: `day-${i}`,
    ...over,
  });
  /** The day's native views: [0] the day, [1] its column, [2] the fill. */
  const views = (tree: ReactTestRenderer, id: string) => host(tree, id).findAll((n) => (n.type as unknown) === 'View');
  const column = (tree: ReactTestRenderer, id: string) => views(tree, id)[1];

  it('gives each day its label for a screen reader and outlines empty days in borderControl', () => {
    const tree = render(
      <ThemeProvider scheme='dark'>
        <DayStrip testID='strip' days={[day(0), day(1, { progress: 0.5 }), day(2, { met: true, current: true })]} />
      </ThemeProvider>
    );
    expect(host(tree, 'day-0').props.accessible).toBe(true);
    expect(host(tree, 'day-0').props.accessibilityLabel).toBe('Day 0');
    expect(flat(column(tree, 'day-0').props.style).borderColor).toBe(DARK.borderControl);
    // Half a day: a half-height accent fill.
    expect(flat(views(tree, 'day-1')[2].props.style)).toMatchObject({
      height: '50%',
      backgroundColor: ACCENT,
    });
    // Met: accent outline, full fill and a check mark (never colour alone).
    expect(flat(column(tree, 'day-2').props.style).borderColor).toBe(ACCENT);
    expect(
      host(tree, 'day-2')
        .findAllByType(Text)
        .map((t) => t.props.children)
    ).toEqual(['✓', 'D2']);
  });

  it('draws a day without a target as a dashed borderControl outline (3:1), never a tier colour or red', () => {
    const tree = render(
      <ThemeProvider scheme='dark'>
        <DayStrip days={[day(0, { noTarget: true })]} />
      </ThemeProvider>
    );
    const style = flat(column(tree, 'day-0').props.style);
    expect(style).toMatchObject({ borderColor: DARK.borderControl, borderStyle: 'dashed' });
    expect(Object.values(RAMP)).not.toContain(style.borderColor);
  });

  it('marks a frozen day with a snowflake and a solid text outline, distinct from met and unmet', () => {
    const tree = render(
      <ThemeProvider scheme='dark'>
        <DayStrip
          days={[
            day(0, { frozen: true, progress: 0.4, accessibilityLabel: 'Day 0, frozen' }),
            day(1, { frozen: true, met: true }),
            day(2),
          ]}
        />
      </ThemeProvider>
    );
    const marks = (id: string) =>
      host(tree, id)
        .findAllByType(Text)
        .map((t) => t.props.children);
    expect(marks('day-0')).toEqual(['\u2744\uFE0E', 'D0']);
    expect(flat(column(tree, 'day-0').props.style)).toMatchObject({ borderColor: DARK.text, borderStyle: 'solid' });
    // The fill still shows what was done that day.
    expect(flat(views(tree, 'day-0')[2].props.style).height).toBe('40%');
    expect(host(tree, 'day-0').props.accessibilityLabel).toBe('Day 0, frozen');
    // Met wins over frozen; an unmet day has no mark.
    expect(marks('day-1')).toEqual(['✓', 'D1']);
    expect(marks('day-2')).toEqual(['D2']);
  });

  it('draws a frozen day solid even where the caller also passed noTarget', () => {
    const tree = render(
      <ThemeProvider scheme='dark'>
        <DayStrip days={[day(0, { frozen: true, noTarget: true })]} />
      </ThemeProvider>
    );
    expect(flat(column(tree, 'day-0').props.style).borderStyle).toBe('solid');
  });
});

describe('MonthGrid', () => {
  const day = (n: number, over: Partial<MonthGridDay> = {}): MonthGridDay => ({
    key: `d${n}`,
    label: String(n),
    progress: 0,
    met: false,
    accessibilityLabel: `Day ${n}`,
    testID: `cell-${n}`,
    ...over,
  });
  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  it('puts the 1st under its weekday in full rows of seven', () => {
    const days = Array.from({ length: 30 }, (_, i) => day(i + 1));
    const tree = render(<MonthGrid testID='grid' weekdays={weekdays} leading={6} days={days} />);
    const rows = host(tree, 'grid').children as ReactTestInstance[];
    expect(rows).toHaveLength(7); // the names and six weeks
    const cells = (row: ReactTestInstance) => row.find((n) => typeof n.type === 'string').children;
    expect(rows.slice(1).map((r) => cells(r).length)).toEqual([7, 7, 7, 7, 7, 7]);
    const firstWeek = cells(rows[1]) as ReactTestInstance[];
    expect(firstWeek.findIndex((c) => c.findAllByType(Text).length > 0)).toBe(6);
  });

  it('marks a met day, dashes a day without a target and keeps days to come from a screen reader', () => {
    const tree = render(
      <ThemeProvider scheme='dark'>
        <MonthGrid
          weekdays={weekdays}
          leading={0}
          days={[day(1, { met: true }), day(2, { noTarget: true }), day(3, { future: true })]}
        />
      </ThemeProvider>
    );
    const box = (id: string) => flat(host(tree, id).findAll((n) => (n.type as unknown) === 'View')[1].props.style);
    expect(
      host(tree, 'cell-1')
        .findAllByType(Text)
        .map((t) => t.props.children)
    ).toEqual(['✓', '1']);
    expect(box('cell-2')).toMatchObject({ borderColor: DARK.borderControl, borderStyle: 'dashed' });
    expect(host(tree, 'cell-2').props.accessibilityLabel).toBe('Day 2');
    expect(host(tree, 'cell-3').props.accessibilityElementsHidden).toBe(true);
    expect(host(tree, 'cell-3').props.accessibilityLabel).toBeUndefined();
  });

  it('marks a frozen day with a snowflake and a solid text outline', () => {
    const tree = render(
      <ThemeProvider scheme='dark'>
        <MonthGrid
          weekdays={weekdays}
          leading={0}
          days={[day(1, { frozen: true, accessibilityLabel: 'Day 1, frozen' }), day(2, { frozen: true, met: true })]}
        />
      </ThemeProvider>
    );
    const box = flat(host(tree, 'cell-1').findAll((n) => (n.type as unknown) === 'View')[1].props.style);
    expect(box).toMatchObject({ borderColor: DARK.text, borderStyle: 'solid' });
    const marks = (id: string) =>
      host(tree, id)
        .findAllByType(Text)
        .map((t) => t.props.children);
    expect(marks('cell-1')).toEqual(['\u2744\uFE0E', '1']);
    expect(marks('cell-2')).toEqual(['✓', '2']);
    expect(host(tree, 'cell-1').props.accessibilityLabel).toBe('Day 1, frozen');
  });
});
