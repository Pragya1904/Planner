import { lazy } from 'react';
import type { FeatureModule } from '@core/features/registry';

export const habitsFeature: FeatureModule = {
  id: 'habits',
  order: 10,
  widgets: [
    { id: 'habits', order: 10, size: 'wide', component: lazy(() => import('./ui/HabitsCard')) },
  ],
  quickAdds: [{ id: 'habit', label: 'Habit', component: lazy(() => import('./ui/QuickAddHabit')) }],
};
