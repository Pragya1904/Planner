import type { AccessCheck, AuthService } from './auth/AuthService';
import type { RepositoryFactory } from './data/Repository';

export interface Services {
  auth: AuthService;
  hasAccess: AccessCheck;
  repositories: RepositoryFactory;
}
