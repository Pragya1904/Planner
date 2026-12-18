import { HashRouter } from 'react-router';
import { UserContext } from '@core/auth/UserContext';
import { FeedContext } from '@core/calendar/feed';
import { DataProvider } from '@core/data/DataContext';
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
      {(user) => (
        <UserContext value={user}>
          <DataProvider key={user.id} userId={user.id} repositories={services.repositories}>
            <FeedContext value={services.fetchFeed}>
              <RegistryContext value={registry}>
                <HashRouter>
                  <AppShell
                    footer={<button onClick={() => void services.auth.signOut()}>Sign out</button>}
                  />
                </HashRouter>
              </RegistryContext>
            </FeedContext>
          </DataProvider>
        </UserContext>
      )}
    </AuthGate>
  );
}
