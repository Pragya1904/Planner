import { HashRouter } from 'react-router';
import { RegistryContext } from '@core/features/RegistryContext';
import type { Services } from '@core/services';
import { AppShell } from './AppShell';
import { AuthGate, Screen } from './AuthGate';
import { registry } from './features';

export function App({ services }: { services: Services | null }) {
  if (!services) {
    return <Screen title="Planner">Firebase is not configured for this build.</Screen>;
  }

  return (
    <AuthGate services={services}>
      {() => (
        <RegistryContext value={registry}>
          <HashRouter>
            <AppShell
              footer={<button onClick={() => void services.auth.signOut()}>Sign out</button>}
            />
          </HashRouter>
        </RegistryContext>
      )}
    </AuthGate>
  );
}
