import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(
    new AppError(
      404,
      'ROUTE_NOT_FOUND',
      `No endpoint matches ${req.method} ${req.originalUrl}.`
    )
  );
}
