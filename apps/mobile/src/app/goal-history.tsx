import { GoalHistoryView } from '@/contexts/goals/ui/goal-history-view';
import { useLiveSession } from '@/contexts/recording/ui/use-live-session';

/** Start tab, Daily goal card → the goal's calendar of months. Counts the recording in progress, as the card does. */
export default function GoalHistoryScreen() {
  return <GoalHistoryView live={useLiveSession()} />;
}
