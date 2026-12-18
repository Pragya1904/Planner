import { lazy } from 'react';
import type { FeatureModule } from '@core/features/registry';
import { HeartIcon } from '@shared/icons';

export const healthFeature: FeatureModule = {
  id: 'health',
  order: 48,
  pages: [
    {
      path: '/health',
      label: 'Health',
      icon: HeartIcon,
      component: lazy(() => import('./HealthPage')),
    },
  ],
  widgets: [
    { id: 'steps', order: 25, size: 'compact', component: lazy(() => import('./StepsCard')) },
  ],
};
