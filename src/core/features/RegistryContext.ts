import { createContext, useContext } from 'react';
import type { FeatureRegistry } from './registry';

export const RegistryContext = createContext<FeatureRegistry>({
  pages: [],
  widgets: [],
  quickAdds: [],
  sidebar: [],
  agenda: [],
});

export const useRegistry = () => useContext(RegistryContext);
