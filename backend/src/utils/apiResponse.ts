import type { Response } from 'express';

export interface SuccessEnvelope<T> {
  success: true;
  data: T;
  meta: Record<string, unknown>;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  meta: Record<string, unknown> = {}
): Response<SuccessEnvelope<T>> {
  return res.status(statusCode).json({
    success: true,
    data,
    meta,
  });
}
