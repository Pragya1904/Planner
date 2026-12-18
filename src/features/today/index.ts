import type { FeatureModule } from '@core/features/registry';
import { TodayPage } from './TodayPage';

export const todayFeature: FeatureModule = {
  id: 'today',
  order: 0,
  pages: [{ path: '/', label: 'Today', icon: '🏡', component: TodayPage }],
};
