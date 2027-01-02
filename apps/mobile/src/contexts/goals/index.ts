// Public API of the Goals context: the Daily goal (minutes of moving time a day, opt-in).
import { GetDailyGoal, GetGoalHistory, type GoalsDeps, HideGoalOffer, SetDailyGoal } from './application/use-cases';

export function createGoalsApi(deps: GoalsDeps) {
  return {
    /** Today, the last 7 days, the streak and the freezes held, from stored Activities. */
    view: new GetDailyGoal(deps),
    /** The newest months with their days and summary, back to the first goal. */
    history: new GetGoalHistory(deps),
    /** From today on; null turns it off. Rejects with DomainError 'goal.minutes-invalid'. */
    set: new SetDailyGoal(deps),
    hideOffer: new HideGoalOffer(deps),
  };
}
export type GoalsApi = ReturnType<typeof createGoalsApi>;
export type { GoalActivitySource, GoalsDeps } from './application/use-cases';
export type * from './contract';
export { addLiveMovingTime } from './domain/daily-goal';
export { DAILY_GOAL_LIMITS, STREAK_FREEZE } from './domain/daily-goal.constants';
export { addLiveToHistory } from './domain/goal-months';
export type { LocalCalendar } from './domain/local-calendar';
