import { doc, getDoc, type Firestore } from 'firebase/firestore';
import type { AccessCheck } from '@core/auth/AuthService';

/** The security rules refuse this read unless the user is on the allowlist. */
export const firestoreAccessCheck =
  (db: Firestore): AccessCheck =>
  async (userId) => {
    try {
      await getDoc(doc(db, 'users', userId, 'meta', 'access'));
      return true;
    } catch (error) {
      if ((error as { code?: string }).code === 'permission-denied') return false;
      throw error;
    }
  };
