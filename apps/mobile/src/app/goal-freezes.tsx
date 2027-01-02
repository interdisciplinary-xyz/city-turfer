import { router } from 'expo-router';

import { GoalFreezeInfo } from '@/contexts/goals/ui/goal-freeze-info';
import { useLiveSession } from '@/contexts/recording/ui/use-live-session';

/** Start tab card's freeze count or "What's a freeze?" → what a streak freeze is (modal). Counts the recording in progress, as the card does. */
export default function GoalFreezesScreen() {
  return <GoalFreezeInfo live={useLiveSession()} onDone={() => router.back()} />;
}
