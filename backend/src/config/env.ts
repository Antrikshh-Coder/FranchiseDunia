import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5001),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  MONGODB_URI: z.string().trim().optional().default(''),
  /** Picks the database when the connection string names none, as with Atlas set up from Vercel. */
  MONGODB_DB_NAME: z.string().trim().optional().default(''),
  JWT_SECRET: z.string().trim().optional().default(''),
  JWT_EXPIRES_IN: z.string().default('7d'),
  /** Creates the demo accounts and samples on start. Defaults to true in development only. */
  AUTO_SEED_DEMO: z.enum(['true', 'false']).optional(),
  /** Number of reverse proxies in front of the API. Never "true": that lets visitors fake their IP. */
  TRUST_PROXY: z.coerce.number().int().min(0).max(10).default(0),
  RATE_LIMIT_ENABLED: z.enum(['true', 'false']).optional(),
  /** Defaults to console in development (emails are printed in the terminal) and off elsewhere. */
  EMAIL_MODE: z.enum(['off', 'console', 'resend', 'smtp']).optional(),
  RESEND_API_KEY: z.string().trim().optional().default(''),
  /** For EMAIL_MODE=smtp. With Gmail, the password is an app password, not the account password. */
  SMTP_HOST: z.string().trim().optional().default('smtp.gmail.com'),
  SMTP_USER: z.string().trim().optional().default(''),
  SMTP_PASSWORD: z.string().optional().default(''),
  EMAIL_FROM: z.string().trim().optional().default(''),
  WEB_APP_URL: z.string().trim().url().optional().or(z.literal('')).default(''),
  /** Logo upload stays off until all three are set. */
  CLOUDINARY_CLOUD_NAME: z.string().trim().optional().default(''),
  CLOUDINARY_API_KEY: z.string().trim().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().trim().optional().default(''),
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

const isProduction = parsed.data.NODE_ENV === 'production';
const isDevelopment = parsed.data.NODE_ENV === 'development';

const autoSeedDemo = parsed.data.AUTO_SEED_DEMO
  ? parsed.data.AUTO_SEED_DEMO === 'true'
  : isDevelopment;
if (isProduction && autoSeedDemo) {
  throw new Error(
    'AUTO_SEED_DEMO must be false in production: it creates an admin account with a public password.'
  );
}

const emailMode = parsed.data.EMAIL_MODE ?? (isDevelopment ? 'console' : 'off');
if (isProduction && emailMode === 'console') {
  throw new Error('EMAIL_MODE=console is for local use only. Use "resend", "smtp" or "off" in production.');
}
const emailNeeds = {
  off: [],
  console: [],
  resend: ['RESEND_API_KEY', 'EMAIL_FROM', 'WEB_APP_URL'],
  smtp: ['SMTP_USER', 'SMTP_PASSWORD', 'WEB_APP_URL'],
} as const;
{
  const missing = emailNeeds[emailMode].filter(
    (name) => !parsed.data[name]
  );
  if (missing.length > 0) {
    throw new Error(`EMAIL_MODE=${emailMode} also needs: ${missing.join(', ')}.`);
  }
}

const cloudinaryNames = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'] as const;
const missingCloudinary = cloudinaryNames.filter((name) => !parsed.data[name]);
if (missingCloudinary.length > 0 && missingCloudinary.length < cloudinaryNames.length) {
  throw new Error(`Logo upload also needs: ${missingCloudinary.join(', ')}.`);
}

export const env = {
  ...parsed.data,
  JWT_SECRET: resolvedJwtSecret,
  isProduction,
  /** Undefined means the database named in MONGODB_URI. */
  mongoDbName: parsed.data.MONGODB_DB_NAME || undefined,
  autoSeedDemo,
  emailMode,
  logoUploadEnabled: missingCloudinary.length === 0,
  webAppUrl: (parsed.data.WEB_APP_URL || 'http://localhost:3000').replace(/\/+$/, ''),
  rateLimitEnabled: parsed.data.RATE_LIMIT_ENABLED
    ? parsed.data.RATE_LIMIT_ENABLED === 'true'
    : parsed.data.NODE_ENV !== 'test',
  corsOriginsList: parsed.data.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};
