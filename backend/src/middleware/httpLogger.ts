import pinoHttp from 'pino-http';
import { logger } from '../config/logger';

export const httpLoggerMiddleware = pinoHttp({
  logger,
  genReqId: (req) => (req as { requestId?: string }).requestId || 'req_unknown',
  customSuccessMessage: (req, res) => `${req.method} ${req.url} -> ${res.statusCode}`,
});
