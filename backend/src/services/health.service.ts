import { getDatabaseHealth } from '../config/database';
import { env } from '../config/env';

export interface HealthReport {
  api: 'ok';
  server: {
    status: 'running';
    environment: string;
    uptimeSeconds: number;
    timestamp: string;
  };
  database: ReturnType<typeof getDatabaseHealth>;
}

export function getHealthStatus(): { statusCode: number; report: HealthReport } {
  const dbHealth = getDatabaseHealth();
  const report: HealthReport = {
    api: 'ok',
    server: {
      status: 'running',
      environment: env.NODE_ENV,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    database: dbHealth,
  };

  // HTTP 200 reports honest database state; 503 only if explicitly requested in strict readiness checks
  return {
    statusCode: 200,
    report,
  };
}
