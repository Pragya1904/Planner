import { lazy } from 'react';
import type { FeatureModule } from '@core/features/registry';

export const sleepFeature: FeatureModule = {
  id: 'sleep',
  order: 50,
  widgets: [{ id: 'sleep', order: 55, component: lazy(() => import('./SleepCard')) }],
};
