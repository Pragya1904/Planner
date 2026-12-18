import { lazy } from 'react';
import type { FeatureModule } from '@core/features/registry';
import { TrophyIcon } from '@shared/icons';

export const gamificationFeature: FeatureModule = {
  id: 'gamification',
  order: 40,
  pages: [
    {
      path: '/trophies',
      label: 'Trophies',
      icon: TrophyIcon,
      component: lazy(() => import('./TrophiesPage')),
    },
  ],
  widgets: [{ id: 'forest', order: 40, component: lazy(() => import('./ForestCard')) }],
  sidebar: lazy(() => import('./SidebarLevel')),
};
