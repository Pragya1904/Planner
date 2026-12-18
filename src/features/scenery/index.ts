import { lazy } from 'react';
import type { FeatureModule } from '@core/features/registry';

export const sceneryFeature: FeatureModule = {
  id: 'scenery',
  order: 5,
  widgets: [
    { id: 'scenery', order: 0, size: 'banner', component: lazy(() => import('./SceneryBanner')) },
  ],
};
