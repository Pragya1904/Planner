import { lazy } from 'react';
import type { FeatureModule } from '@core/features/registry';

export const waterFeature: FeatureModule = {
  id: 'water',
  order: 20,
  widgets: [{ id: 'water', order: 20, component: lazy(() => import('./WaterCard')) }],
};
