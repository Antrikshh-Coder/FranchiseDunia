import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5001),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  MONGODB_URI: z.string().trim().optional().default(''),
  JWT_SECRET: z.string().trim().optional().default(''),
  JWT_EXPIRES_IN: z.string().default('7d'),
  AUTO_SEED_DEMO: z.enum(['true', 'false']).default('true'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ');
  throw new Error(`Invalid environment configuration: ${details}`);
}

const resolvedJwtSecret =
  parsed.data.JWT_SECRET ||
  (parsed.data.NODE_ENV === 'production'
    ? ''
    : 'franchisedunia-dev-only-jwt-secret-change-in-production');

if (!resolvedJwtSecret) {
  throw new Error('JWT_SECRET must be explicitly set in production environment.');
}

export const env = {
  ...parsed.data,
  JWT_SECRET: resolvedJwtSecret,
  autoSeedDemo: parsed.data.AUTO_SEED_DEMO === 'true',
  corsOriginsList: parsed.data.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};
