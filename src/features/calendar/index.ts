import { lazy } from 'react';
import type { FeatureModule } from '@core/features/registry';
import { useEventAgenda } from './useEvents';

export const calendarFeature: FeatureModule = {
  id: 'calendar',
  order: 35,
  quickAdds: [{ id: 'event', label: 'Event', component: lazy(() => import('./QuickAddEvent')) }],
  agenda: useEventAgenda,
};
