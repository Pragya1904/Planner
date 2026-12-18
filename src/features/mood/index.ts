import { lazy } from 'react';
import type { FeatureModule } from '@core/features/registry';

export const moodFeature: FeatureModule = {
  id: 'mood',
  order: 45,
  widgets: [{ id: 'mood', order: 23, component: lazy(() => import('./MoodCard')) }],
};
