import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { UserModel, type PersistedRole } from '../models/user.model';
import { isSessionEnded } from '../services/session.service';
import { AppError } from '../utils/AppError';
import { isBlockedDemoAccount } from '../utils/demoAccounts';
import { getTokenIssuedAtMs, verifyAccessToken, type AuthTokenPayload } from '../utils/jwt';

export function extractBearerOrCookieToken(req: Request): string | null {
  const authHeader = req.header('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieToken = req.cookies?.fd_token as string | undefined;
  return cookieToken || null;
}

type SessionResult =
  | { ok: true; user: NonNullable<Request['authUser']> }
  | { ok: false; error: AppError };

/** The single place that decides whether a session token may be used. */
async function loadSession(token: string): Promise<SessionResult> {
  let decoded: AuthTokenPayload;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    return {
      ok: false,
      error: new AppError(401, 'INVALID_OR_EXPIRED_TOKEN', 'Session token is invalid or expired.'),
    };
  }

  const [user, loggedOut] = await Promise.all([
    UserModel.findById(decoded.sub).select(
      'email fullName roles accountStatus emailVerified passwordChangedAt'
    ),
    isSessionEnded(token),
  ]);
  const signedOut =
    loggedOut ||
    (user?.passwordChangedAt && getTokenIssuedAtMs(decoded) < user.passwordChangedAt.getTime());
  if (!user || user.accountStatus === 'deleted' || signedOut || isBlockedDemoAccount(user.email)) {
    return {
      ok: false,
      error: new AppError(401, 'UNAUTHORIZED', 'Your session is no longer valid. Please sign in again.'),
    };
  }
  if (user.accountStatus === 'suspended') {
    return {
      ok: false,
      error: new AppError(403, 'ACCOUNT_SUSPENDED', 'Your account has been suspended.'),
    };
  }

  return {
    ok: true,
    user: {
      id: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      roles: user.roles,
      emailVerified: user.emailVerified,
    },
  };
}

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerOrCookieToken(req);
  if (token) {
    try {
      const session = await loadSession(token);
      if (session.ok) req.authUser = session.user;
    } catch {
      // Public pages still work, signed out, when the session cannot be checked.
    }
  }
  next();
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerOrCookieToken(req);
  if (!token) {
    next(new AppError(401, 'UNAUTHORIZED', 'Authentication is required.'));
    return;
  }

  try {
    const session = await loadSession(token);
    if (!session.ok) {
      next(session.error);
      return;
    }
    req.authUser = session.user;
    next();
  } catch (err) {
    next(err);
  }
}

/** Use after requireAuth on actions that reach other people. Off when emails cannot be sent. */
export function requireVerifiedEmail(req: Request, _res: Response, next: NextFunction): void {
  if (env.emailMode !== 'off' && !req.authUser?.emailVerified) {
    next(
      new AppError(
        403,
        'EMAIL_NOT_VERIFIED',
        'Please verify your email address first. Open the link in the email we sent you, or request a new one from your dashboard.'
      )
    );
    return;
  }
  next();
}

export function requireRoles(allowedRoles: PersistedRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      next(new AppError(401, 'UNAUTHORIZED', 'Authentication is required.'));
      return;
    }
    const hasRole = req.authUser.roles.some((r) => allowedRoles.includes(r));
    if (!hasRole) {
      next(
        new AppError(
          403,
          'FORBIDDEN_ROLE',
          `One of the following roles is required: ${allowedRoles.join(', ')}.`
        )
      );
      return;
    }
    next();
  };
}
