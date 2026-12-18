import type { Services } from '@core/services';
import { createFirebaseServices } from '@infrastructure/firebase/createFirebaseServices';

/** The only place that decides which implementations the app runs with. */
export function createServices(): Services | null {
  if (import.meta.env.VITE_USE_EMULATORS === 'true') {
    const demo = {
      apiKey: 'demo',
      authDomain: 'localhost',
      projectId: 'demo-planner',
      appId: 'demo',
    };
    return createFirebaseServices(demo, true);
  }

  const settings = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
  return Object.values(settings).every(Boolean) ? createFirebaseServices(settings, false) : null;
}
