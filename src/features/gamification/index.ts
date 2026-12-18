import { lazy } from 'react';
import type { FeatureModule } from '@core/features/registry';

export const gamificationFeature: FeatureModule = {
  id: 'gamification',
  order: 40,
  widgets: [{ id: 'forest', order: 40, component: lazy(() => import('./ForestCard')) }],
  sidebar: lazy(() => import('./SidebarLevel')),
};
