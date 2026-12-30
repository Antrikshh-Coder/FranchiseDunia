import type { IncomingMessage, ServerResponse } from 'node:http';
import pinoHttp from 'pino-http';
import { logger } from '../config/logger';

function pathOnly(url: string | undefined): string {
  return (url ?? '').split('?')[0] ?? '';
}

/**
 * Only these fields reach the log. Headers hold IP addresses, location and, on Vercel, an access
 * token, and the part after "?" can hold what a visitor searched for.
 */
export const logSerializers = {
  req: (req: { id?: unknown; method?: string; url?: string }) => ({
    id: req.id,
    method: req.method,
    path: pathOnly(req.url),
  }),
  res: (res: { statusCode?: number }) => ({ statusCode: res.statusCode }),
};

export const httpLoggerMiddleware = pinoHttp({
  logger,
  genReqId: (req) => (req as { requestId?: string }).requestId || 'req_unknown',
  customSuccessMessage: (req: IncomingMessage, res: ServerResponse) =>
    `${req.method} ${pathOnly(req.url)} -> ${res.statusCode}`,
  serializers: logSerializers,
});
