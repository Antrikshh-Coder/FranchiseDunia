import type { NextFunction, Request, Response } from 'express';
import { UserModel, type PersistedRole } from '../models/user.model';
import { AppError } from '../utils/AppError';
import { verifyAccessToken } from '../utils/jwt';

function extractBearerOrCookieToken(req: Request): string | null {
  const authHeader = req.header('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieToken = req.cookies?.fd_token as string | undefined;
  return cookieToken || null;
}

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerOrCookieToken(req);
  if (!token) {
    next();
    return;
  }

  try {
    const decoded = verifyAccessToken(token);
    const user = await UserModel.findById(decoded.sub).select('email fullName roles accountStatus emailVerified');
    if (user && user.accountStatus === 'active') {
      req.authUser = {
        id: user._id.toString(),
        email: user.email,
        fullName: user.fullName,
        roles: user.roles,
        emailVerified: user.emailVerified,
      };
    }
  } catch {
    // Optional auth ignores expired/invalid tokens gracefully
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
    const decoded = verifyAccessToken(token);
    const user = await UserModel.findById(decoded.sub).select('email fullName roles accountStatus emailVerified');
    if (!user) {
      next(new AppError(401, 'UNAUTHORIZED', 'User session is no longer valid.'));
      return;
    }
    if (user.accountStatus === 'suspended') {
      next(new AppError(403, 'ACCOUNT_SUSPENDED', 'Your account has been suspended.'));
      return;
    }
    req.authUser = {
      id: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      roles: user.roles,
      emailVerified: user.emailVerified,
    };
    next();
  } catch {
    next(new AppError(401, 'INVALID_OR_EXPIRED_TOKEN', 'Session token is invalid or expired.'));
  }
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
