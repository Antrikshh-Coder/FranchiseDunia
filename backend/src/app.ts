import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { httpLoggerMiddleware } from './middleware/httpLogger';
import { generalLimiter } from './middleware/rateLimit';
import { notFoundHandler } from './middleware/notFound';
import { requestIdMiddleware } from './middleware/requestId';
import apiRouter from './routes';
import { AppError } from './utils/AppError';

export function createApp(): express.Application {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);
  app.use(requestIdMiddleware);
  app.use(httpLoggerMiddleware);
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.corsOriginsList.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new AppError(403, 'ORIGIN_NOT_ALLOWED', 'This website address is not allowed to use the API.'));
      },
      credentials: true,
    })
  );
  app.use('/api/v1', (_req, res, next) => {
    // Replies can hold private data, and a proxy in front of the web app may cache them.
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.use('/api/v1', generalLimiter);
  app.use(cookieParser());
  app.use(express.json({ limit: '100kb' }));

  app.use('/api/v1', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
