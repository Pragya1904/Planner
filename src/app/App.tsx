import { HashRouter } from 'react-router';
import { RegistryContext } from '@core/features/RegistryContext';
import { AppShell } from './AppShell';
import { registry } from './features';

export function App() {
  return (
    <RegistryContext value={registry}>
      <HashRouter>
        <AppShell />
      </HashRouter>
    </RegistryContext>
  );
}
