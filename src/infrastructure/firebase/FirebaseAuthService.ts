import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut,
  type Auth,
} from 'firebase/auth';
import type { AuthService, User } from '@core/auth/AuthService';

const DISMISSED = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

export class FirebaseAuthService implements AuthService {
  constructor(
    private readonly auth: Auth,
    private readonly useEmulator = false,
  ) {}

  onChange(listener: (user: User | null) => void): () => void {
    return onAuthStateChanged(this.auth, (user) =>
      listener(user && { id: user.uid, name: user.displayName ?? 'there' }),
    );
  }

  async signIn(): Promise<void> {
    if (this.useEmulator) {
      // The emulator accepts an unsigned test identity, so end-to-end tests need no Google account.
      const claims = { sub: 'test-user', email: 'test@example.com', email_verified: true };
      await signInWithCredential(this.auth, GoogleAuthProvider.credential(JSON.stringify(claims)));
      return;
    }
    try {
      await signInWithPopup(this.auth, new GoogleAuthProvider());
    } catch (error) {
      if (!DISMISSED.includes((error as { code?: string }).code ?? '')) throw error;
    }
  }

  async signOut(): Promise<void> {
    await signOut(this.auth);
  }
}
