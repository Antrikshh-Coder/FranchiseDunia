import type { Request } from 'express';
import { ipKeyGenerator, rateLimit, type Options } from 'express-rate-limit';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

const MINUTE = 60_000;

function createLimiter(options: Partial<Options>) {
  return rateLimit({
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      // The web app parses every reply as JSON, so use the normal error format.
      next(new AppError(429, 'RATE_LIMITED', 'Too many attempts. Please wait a while and try again.'));
    },
    ...options,
    skip: (req, res) => !env.rateLimitEnabled || Boolean(options.skip?.(req, res)),
  });
}

function ipKey(req: Request): string {
  return ipKeyGenerator(req.ip ?? 'unknown');
}

export const generalLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 600,
  skip: (req) => req.path.startsWith('/health'),
});

/** Both login limits count failed attempts only. */
export const loginIpLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 10,
  skipSuccessfulRequests: true,
});
export const loginEmailLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 20,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => {
    const email = (req.body as { email?: unknown } | undefined)?.email;
    return typeof email === 'string' ? `email:${email.trim().toLowerCase()}` : ipKey(req);
  },
});

export const registerLimiter = createLimiter({ windowMs: 60 * MINUTE, limit: 10 });
export const accountEmailLimiter = createLimiter({ windowMs: 60 * MINUTE, limit: 5 });
export const contactFormLimiter = createLimiter({ windowMs: 60 * MINUTE, limit: 5 });

/** Use after requireAuth. */
export const connectionLimiter = createLimiter({
  windowMs: 60 * MINUTE,
  limit: 20,
  keyGenerator: (req) => req.authUser?.id ?? ipKey(req),
});
export const logoUploadLimiter = createLimiter({
  windowMs: 60 * MINUTE,
  limit: 20,
  keyGenerator: (req) => req.authUser?.id ?? ipKey(req),
});
