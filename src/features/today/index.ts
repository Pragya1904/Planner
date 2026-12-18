import type { FeatureModule } from '@core/features/registry';
import { HomeIcon } from '@shared/icons';
import { TodayPage } from './TodayPage';

export const todayFeature: FeatureModule = {
  id: 'today',
  order: 0,
  pages: [{ path: '/', label: 'Today', icon: HomeIcon, component: TodayPage }],
};
