import { lazy } from 'react';
import type { FeatureModule } from '@core/features/registry';

export const breathingFeature: FeatureModule = {
  id: 'breathing',
  order: 52,
  widgets: [{ id: 'breathing', order: 24, component: lazy(() => import('./BreatheCard')) }],
};
