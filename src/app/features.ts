import { createRegistry } from '@core/features/registry';
import { habitsFeature } from '@features/habits';
import { settingsFeature } from '@features/settings';
import { todayFeature } from '@features/today';

/** Add a new feature here; nothing else in the app needs to change. */
export const registry = createRegistry([todayFeature, habitsFeature, settingsFeature]);
