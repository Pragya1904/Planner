import { lazy } from 'react';
import type { FeatureModule } from '@core/features/registry';

export const gamificationFeature: FeatureModule = {
  id: 'gamification',
  order: 40,
  sidebar: lazy(() => import('./SidebarLevel')),
};
