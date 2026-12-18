export interface User {
  id: string;
  name: string;
}

export interface AuthService {
  /** Calls the listener now or soon, and on every change. Returns an unsubscribe function. */
  onChange(listener: (user: User | null) => void): () => void;
  signIn(): Promise<void>;
  signOut(): Promise<void>;
}

/** Resolves to false when the user is signed in but not allowed to use the planner. */
export type AccessCheck = (userId: string) => Promise<boolean>;
