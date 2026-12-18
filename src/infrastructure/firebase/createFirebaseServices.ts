import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import {
  connectFirestoreEmulator,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import type { Entity } from '@core/data/Repository';
import type { Services } from '@core/services';
import { firestoreAccessCheck } from './access';
import { FirebaseAuthService } from './FirebaseAuthService';
import { FirestoreRepository } from './FirestoreRepository';
import { relayFeed } from './relayFeed';

export interface FirebaseSettings {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
}

export function createFirebaseServices(
  settings: FirebaseSettings,
  useEmulator: boolean,
  relayUrl?: string,
): Services {
  const app = initializeApp(settings);
  const auth = getAuth(app);
  const db = initializeFirestore(app, {
    // Optional fields that are not set are left out instead of being rejected.
    ignoreUndefinedProperties: true,
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });

  if (useEmulator) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }

  return {
    auth: new FirebaseAuthService(auth, useEmulator),
    hasAccess: firestoreAccessCheck(db),
    repositories: <T extends Entity>(userId: string, name: string) =>
      new FirestoreRepository<T>(db, userId, name),
    fetchFeed: relayUrl ? relayFeed(relayUrl, auth) : null,
  };
}
