import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import type { PersistedRole } from '../models/user.model';

export interface AuthTokenPayload {
  sub: string;
  email: string;
  roles: PersistedRole[];
}

export function signAccessToken(payload: AuthTokenPayload): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

export function verifyAccessToken(token: string): AuthTokenPayload {
  return jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;
}
