import { lazy } from 'react';
import type { FeatureModule } from '@core/features/registry';
import { BookIcon } from '@shared/icons';

export const journalFeature: FeatureModule = {
  id: 'journal',
  order: 46,
  pages: [
    {
      path: '/journal',
      label: 'Journal',
      icon: BookIcon,
      component: lazy(() => import('./JournalPage')),
    },
  ],
};
