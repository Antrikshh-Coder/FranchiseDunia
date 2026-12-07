import type { Request, Response } from 'express';
import { z } from 'zod';
import { getHealthStatus } from '../services/health.service';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/AppError';

export const healthQuerySchema = z.object({
  strict: z.enum(['true', 'false']).optional(),
});

export function handleGetHealth(req: Request, res: Response): void {
  const { report } = getHealthStatus();

  if (req.query.strict === 'true' && report.database.status !== 'connected') {
    throw new AppError(
      503,
      'DATABASE_UNAVAILABLE',
      `Database is currently ${report.database.status}.`
    );
  }

  sendSuccess(res, report, 200);
}
