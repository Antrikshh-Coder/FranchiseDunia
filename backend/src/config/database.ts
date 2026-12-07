import mongoose from 'mongoose';
import { seedDatabaseIfEmpty } from '../seed/seedDatabase';
import { env } from './env';
import { logger } from './logger';

export type DatabaseStatus = 'connected' | 'connecting' | 'disconnected' | 'unconfigured' | 'unavailable';

let lastConnectionError: string | null = null;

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
 * honest degraded database status via GET /api/v1/health.
 */
export async function connectDatabase(): Promise<void> {
  if (!env.MONGODB_URI) {
    lastConnectionError = null;
    logger.warn('MONGODB_URI is not set. Backend starting without an active database connection.');
    return;
  }

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 4000,
    });
    lastConnectionError = null;
    logger.info({ dbName: mongoose.connection.name }, 'Connected to MongoDB');
    if (env.autoSeedDemo && env.NODE_ENV !== 'test') {
      await seedDatabaseIfEmpty();
    }
  } catch (error) {
    lastConnectionError = error instanceof Error ? error.message : 'Unknown MongoDB connection error';
    logger.error({ err: error }, 'Failed to connect to MongoDB; continuing in degraded mode');
  }
}

export async function disconnectDatabase(): Promise<void> {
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
