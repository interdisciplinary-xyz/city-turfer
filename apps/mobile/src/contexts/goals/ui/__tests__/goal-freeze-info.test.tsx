import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import { applyLanguageSetting, resetLanguageStateForTests } from '@/i18n/language-state';

import type { DailyGoalView } from '../../contract';
import { GoalFreezeInfo } from '../goal-freeze-info';
import { useDailyGoal } from '../hooks';

// Plain host components stand in for React Native and the design system (node test environment),
// as in goal-card.test.tsx: the sheet's copy, numbers and close are checked here.
jest.mock('react-native', () => {
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  const host = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, props.children as never);
  return {
    View: host('View'),
    Text: host('Text'),
    ScrollView: host('ScrollView'),
    ActivityIndicator: host('ActivityIndicator'),
    Platform: { OS: 'ios' },
    StyleSheet: { create: <S,>(s: S) => s, hairlineWidth: 1 },
  };
});
jest.mock('@/ui-kit/components', () => {
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  return { Button: (props: Record<string, unknown>) => createElement('Button', props) };
});
jest.mock('@/ui-kit/symbol', () => {
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  return { FreezeSymbol: (props: Record<string, unknown>) => createElement('FreezeSymbol', props) };
});
jest.mock('@/ui-kit/theme', () => ({
  usePalette: () => ({ text: 'text', muted: 'muted', border: 'border', borderControl: 'control', card: 'card' }),
}));
jest.mock('@/i18n', () => ({ useT: (ns: 'goals') => jest.requireActual('@/i18n/translator').translator(ns) }));
jest.mock('../hooks', () => ({ useDailyGoal: jest.fn() }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Only what the sheet reads: the days to the next freeze (null at the cap). */
const viewWith = (daysToNextFreeze: number | null) => ({ daysToNextFreeze, freezesHeld: 0 }) as DailyGoalView;

const onDone = jest.fn();

type Live = { movingS: number; startedAt: number } | null;

function render(view: DailyGoalView | null, live: Live = null): ReactTestRenderer {
  jest.mocked(useDailyGoal).mockReturnValue(view);
  let tree!: ReactTestRenderer;
  act(() => {
    tree = create(<GoalFreezeInfo live={live} onDone={onDone} />);
  });
  return tree;
}

const byId = (tree: ReactTestRenderer, testID: string): ReactTestInstance =>
  tree.root.find((n) => typeof n.type === 'string' && n.props.testID === testID);
const text = (node: ReactTestInstance): string => [node.props.children].flat().join('');
const texts = (tree: ReactTestRenderer): string[] => tree.root.findAll((n) => n.type === ('Text' as never)).map(text);

beforeEach(() => {
  resetLanguageStateForTests('en-US');
  onDone.mockReset();
});

describe('GoalFreezeInfo', () => {
  it('explains earning, use and goal off, then the days to the next freeze', () => {
    const tree = render(viewWith(3));
    expect(byId(tree, 'goal-freeze-info')).toBeTruthy();
    expect(texts(tree)).toEqual([
      'Meet your goal 7 days in a row to earn a freeze. You can hold 2.',
      "On a day under your goal, a freeze covers it by itself, so your streak carries on. A frozen day doesn't add to the count.",
      'A day with the goal turned off ends the streak.',
      '3 more days to your next freeze',
    ]);
    expect(text(byId(render(viewWith(1)), 'goal-freeze-progress'))).toBe('1 more day to your next freeze');
  });

  it('says the most are held at the cap', () => {
    expect(text(byId(render(viewWith(null)), 'goal-freeze-progress'))).toBe(
      "You're holding 2 freezes, the most you can."
    );
  });

  it('counts the recording in progress, as the card does', () => {
    const live = { movingS: 600, startedAt: 1_700_000_000_000 };
    render(viewWith(1), live);
    expect(useDailyGoal).toHaveBeenLastCalledWith(live);
    render(viewWith(1));
    expect(useDailyGoal).toHaveBeenLastCalledWith(null);
  });

  it('closes on Got it', () => {
    const tree = render(viewWith(3));
    const close = byId(tree, 'goal-freeze-close');
    expect(close.props.label).toBe('Got it');
    act(() => close.props.onPress());
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('waits for the goal before showing numbers', () => {
    const tree = render(null);
    expect(tree.root.findAll((n) => n.props.testID === 'goal-freeze-info')).toHaveLength(0);
    expect(tree.root.findAllByType('ActivityIndicator' as never)).toHaveLength(1);
  });

  it('speaks Polish with every plural', () => {
    applyLanguageSetting('pl', 'en-US');
    const tree = render(viewWith(5));
    expect(texts(tree)[0]).toBe('Osiągaj cel 7 dni z rzędu, by zdobyć zamrożenie. Możesz mieć najwyżej 2.');
    expect(text(byId(tree, 'goal-freeze-progress'))).toBe('Jeszcze 5 dni do kolejnego zamrożenia');
    expect(text(byId(render(viewWith(1)), 'goal-freeze-progress'))).toBe('Jeszcze 1 dzień do kolejnego zamrożenia');
    expect(text(byId(render(viewWith(2)), 'goal-freeze-progress'))).toBe('Jeszcze 2 dni do kolejnego zamrożenia');
    expect(text(byId(render(viewWith(null)), 'goal-freeze-progress'))).toBe('Masz 2 zamrożenia, najwięcej, ile można.');
  });
});
