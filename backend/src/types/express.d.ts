import type { PersistedRole } from '../models/user.model';

export interface AuthenticatedUserContext {
  id: string;
  email: string;
  fullName: string;
  roles: PersistedRole[];
  emailVerified: boolean;
}

declare global {
  namespace Express {
    interface Request {
      requestId: string;
      authUser?: AuthenticatedUserContext;
    }
  }
}
