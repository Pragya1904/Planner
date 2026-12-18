import type { AuthService, User } from '@core/auth/AuthService';

export class InMemoryAuth implements AuthService {
  private readonly listeners = new Set<(user: User | null) => void>();
  private user: User | null = null;

  constructor(private readonly account: User) {}

  onChange(listener: (user: User | null) => void): () => void {
    this.listeners.add(listener);
    listener(this.user);
    return () => this.listeners.delete(listener);
  }

  async signIn(): Promise<void> {
    this.publish(this.account);
  }

  async signOut(): Promise<void> {
    this.publish(null);
  }

  private publish(user: User | null): void {
    this.user = user;
    this.listeners.forEach((listener) => listener(user));
  }
}
