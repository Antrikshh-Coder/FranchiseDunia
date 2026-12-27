import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { AppError } from '../utils/AppError';

/** Turns known library errors, which are the caller's mistake, into 4xx replies. */
function toAppError(err: Error): AppError | null {
  if (err instanceof AppError) return err;

  const { name, code, type } = err as Error & { code?: unknown; type?: unknown };
  if (name === 'CastError') {
    return new AppError(400, 'INVALID_ID', 'The request contains an invalid id or value.');
  }
  if (name === 'ValidationError') {
    return new AppError(400, 'VALIDATION_ERROR', 'Request validation failed.');
  }
  if (type === 'entity.parse.failed') {
    return new AppError(400, 'INVALID_JSON', 'The request body is not valid JSON.');
  }
  if (type === 'entity.too.large') {
    return new AppError(413, 'PAYLOAD_TOO_LARGE', 'The request body is too large.');
  }
  if (code === 11000) {
    return new AppError(409, 'DUPLICATE_RECORD', 'This record already exists.');
  }
  return null;
}

export function errorHandler(
  rawError: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const requestId = req.requestId || 'unknown';
  const err = toAppError(rawError) ?? rawError;

  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error({ err, requestId }, 'Operational server error');
    } else {
      logger.warn(
        {
          code: err.code,
          statusCode: err.statusCode,
          requestId,
          // Keep the original error when it came from a library, to tell a bad request from a bug.
          ...(rawError !== err && { cause: rawError.message }),
        },
        err.message
      );
    }

    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
        requestId,
      },
    });
    return;
  }

  logger.error({ err, requestId }, 'Unhandled error');

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message:
        env.NODE_ENV === 'production'
          ? 'An unexpected internal error occurred.'
          : err.message || 'An unexpected internal error occurred.',
      details: [],
      requestId,
    },
  });
}
