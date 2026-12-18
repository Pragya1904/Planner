import { createRegistry } from '@core/features/registry';
import { gamificationFeature } from '@features/gamification';
import { habitsFeature } from '@features/habits';
import { sceneryFeature } from '@features/scenery';
import { settingsFeature } from '@features/settings';
import { todayFeature } from '@features/today';
import { todosFeature } from '@features/todos';
import { waterFeature } from '@features/water';
import { sleepFeature } from '@features/sleep';
import { moodFeature } from '@features/mood';
import { journalFeature } from '@features/journal';
import { breathingFeature } from '@features/breathing';
import { healthFeature } from '@features/health';
import { calendarFeature } from '@features/calendar';

/** Add a new feature here; nothing else in the app needs to change. */
export const registry = createRegistry([
  todayFeature,
  sceneryFeature,
  habitsFeature,
  waterFeature,
  todosFeature,
  gamificationFeature,
  sleepFeature,
  moodFeature,
  journalFeature,
  breathingFeature,
  healthFeature,
  calendarFeature,
  settingsFeature,
]);
