import type { AccessCheck, AuthService } from './auth/AuthService';
import type { FetchFeed } from './calendar/feed';
import type { RepositoryFactory } from './data/Repository';

export interface Services {
  auth: AuthService;
  hasAccess: AccessCheck;
  repositories: RepositoryFactory;
  /** Null until the calendar relay is set up. */
  fetchFeed: FetchFeed | null;
}
