import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import type { PersistedRole } from '../models/user.model';

export interface AuthTokenPayload {
  sub: string;
  email: string;
  roles: PersistedRole[];
  /** Issue time in milliseconds. The standard `iat` is in whole seconds, too coarse for a password reset. */
  issuedAtMs?: number;
  iat?: number;
  /** Expiry time in seconds. */
  exp?: number;
}

export function signAccessToken(payload: Pick<AuthTokenPayload, 'sub' | 'email' | 'roles'>): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };
  return jwt.sign({ ...payload, issuedAtMs: Date.now() }, env.JWT_SECRET, options);
}

export function verifyAccessToken(token: string): AuthTokenPayload {
  return jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;
}

export function getTokenIssuedAtMs(payload: AuthTokenPayload): number {
  return payload.issuedAtMs ?? (payload.iat ?? 0) * 1000;
}
