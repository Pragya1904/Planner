import { createContext, useContext } from 'react';
import type { FeatureRegistry } from './registry';

export const RegistryContext = createContext<FeatureRegistry>({ pages: [], widgets: [] });

export const useRegistry = () => useContext(RegistryContext);
