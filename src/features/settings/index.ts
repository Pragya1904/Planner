import type { FeatureModule } from '@core/features/registry';
import { SettingsPage } from './SettingsPage';

export const settingsFeature: FeatureModule = {
  id: 'settings',
  order: 100,
  pages: [{ path: '/settings', label: 'Settings', icon: '⚙️', component: SettingsPage }],
};
