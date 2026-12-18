import type { FeatureModule } from '@core/features/registry';
import { SettingsIcon } from '@shared/icons';
import { SettingsPage } from './SettingsPage';

export const settingsFeature: FeatureModule = {
  id: 'settings',
  order: 100,
  pages: [{ path: '/settings', label: 'Settings', icon: SettingsIcon, component: SettingsPage }],
};
