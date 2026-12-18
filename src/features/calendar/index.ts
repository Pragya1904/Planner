import { lazy } from 'react';
import type { FeatureModule } from '@core/features/registry';
import { CalendarIcon } from '@shared/icons';
import { useEventAgenda } from './useEvents';

export const calendarFeature: FeatureModule = {
  id: 'calendar',
  order: 35,
  pages: [
    {
      path: '/calendar',
      label: 'Calendar',
      icon: CalendarIcon,
      component: lazy(() => import('./CalendarPage')),
    },
  ],
  quickAdds: [{ id: 'event', label: 'Event', component: lazy(() => import('./QuickAddEvent')) }],
  widgets: [
    { id: 'timeline', order: 21, size: 'banner', component: lazy(() => import('./DayTimeline')) },
  ],
  agenda: useEventAgenda,
};
