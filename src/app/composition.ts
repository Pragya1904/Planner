import type { Entity } from '@core/data/Repository';
import type { Services } from '@core/services';
import { createFirebaseServices } from '@infrastructure/firebase/createFirebaseServices';
import { demoFeed } from '@infrastructure/memory/demoFeed';
import { InMemoryAuth } from '@infrastructure/memory/InMemoryAuth';
import { InMemoryRepository } from '@infrastructure/memory/InMemoryRepository';

/** The only place that decides which implementations the app runs with. */
export function createServices(): Services | null {
  // For trying the app out locally: nothing is saved and nothing leaves the browser.
  if (import.meta.env.DEV && import.meta.env.VITE_DEMO === 'true') {
    const stores = new Map<string, InMemoryRepository<Entity>>();
    return {
      auth: new InMemoryAuth({ id: 'demo', name: 'Demo' }),
      hasAccess: async () => true,
      fetchFeed: demoFeed,
      repositories: <T extends Entity>(userId: string, name: string) => {
        const key = `${userId}/${name}`;
        const repository = stores.get(key) ?? new InMemoryRepository<Entity>();
        stores.set(key, repository);
        return repository as unknown as InMemoryRepository<T>;
      },
    };
  }

  if (import.meta.env.VITE_USE_EMULATORS === 'true') {
    const demo = {
      apiKey: 'demo',
      authDomain: 'localhost',
      projectId: 'demo-planner',
      appId: 'demo',
    };
    return createFirebaseServices(demo, true, import.meta.env.VITE_CALENDAR_RELAY_URL);
  }

  const settings = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
  return Object.values(settings).every(Boolean)
    ? createFirebaseServices(settings, false, import.meta.env.VITE_CALENDAR_RELAY_URL)
    : null;
}
