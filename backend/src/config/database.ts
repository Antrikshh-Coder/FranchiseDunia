import { attachDatabasePool } from '@vercel/functions';
import mongoose from 'mongoose';
import { seedDatabaseIfEmpty } from '../seed/seedDatabase';
import { env } from './env';
import { logger } from './logger';

export type DatabaseStatus = 'connected' | 'connecting' | 'disconnected' | 'unconfigured' | 'unavailable';

const FIRST_RETRY_MS = 2_000;
const MAX_RETRY_MS = 60_000;

/**
 * Vercel can run several copies of the API, and the free Atlas cluster allows 500 connections in
 * total. Small pools that close when idle keep well below that.
 */
const VERCEL_POOL_OPTIONS = { maxPoolSize: 5, minPoolSize: 0, maxIdleTimeMS: 10_000 };

let lastConnectionError: string | null = null;
let retryTimer: NodeJS.Timeout | null = null;
let stopped = false;

function mapReadyState(readyState: number): DatabaseStatus {
  switch (readyState) {
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    case 0:
    case 3:
    default:
      return lastConnectionError ? 'unavailable' : 'disconnected';
  }
}

/**
 * Connects to MongoDB when MONGODB_URI is configured.
 * Never throws on startup failure so the API can start cleanly and report
 * honest degraded database status via GET /api/v1/health. A failed first attempt is
 * retried with a growing delay. After that the MongoDB driver reconnects by itself.
 */
export async function connectDatabase(retryDelayMs = FIRST_RETRY_MS): Promise<void> {
  if (!env.MONGODB_URI) {
    lastConnectionError = null;
    logger.warn('MONGODB_URI is not set. Backend starting without an active database connection.');
    return;
  }

  try {
    await mongoose.connect(env.MONGODB_URI, {
      dbName: env.mongoDbName,
      serverSelectionTimeoutMS: 4000,
      ...(process.env.VERCEL ? VERCEL_POOL_OPTIONS : {}),
    });
    // Lets Vercel close idle connections before it pauses this copy of the API.
    if (process.env.VERCEL) attachDatabasePool(mongoose.connection.getClient());
    lastConnectionError = null;
    logger.info({ dbName: mongoose.connection.name }, 'Connected to MongoDB');
    if (env.autoSeedDemo && env.NODE_ENV !== 'test') {
      await seedDatabaseIfEmpty();
    }
  } catch (error) {
    lastConnectionError = error instanceof Error ? error.message : 'Unknown MongoDB connection error';
    logger.error({ err: error }, 'Failed to connect to MongoDB; continuing in degraded mode');

    if (env.NODE_ENV !== 'test' && !stopped && mongoose.connection.readyState !== 1) {
      logger.info({ retryInMs: retryDelayMs }, 'Will try MongoDB again');
      retryTimer = setTimeout(() => {
        void connectDatabase(Math.min(retryDelayMs * 2, MAX_RETRY_MS));
      }, retryDelayMs);
    }
  }
}

export async function disconnectDatabase(): Promise<void> {
  stopped = true;
  if (retryTimer) clearTimeout(retryTimer);
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function getDatabaseHealth(): {
  configured: boolean;
  status: DatabaseStatus;
  databaseName: string | null;
  error: string | null;
} {
  if (!env.MONGODB_URI) {
    return {
      configured: false,
      status: 'unconfigured',
      databaseName: null,
      error: 'MONGODB_URI environment variable is not configured.',
    };
  }

  const status = mapReadyState(mongoose.connection.readyState);
  return {
    configured: true,
    status,
    databaseName: status === 'connected' ? mongoose.connection.name : null,
    error: status === 'connected' ? null : lastConnectionError,
  };
}
