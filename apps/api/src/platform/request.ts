import { randomUUID } from 'node:crypto';
import type { MiddlewareHandler } from 'hono';
import type { Logger } from './log';

export type RequestVariables = {
  requestId: string;
};

/** Assign a request id and emit one structured access log line when the response finishes. */
export function requestContext(log: Logger): MiddlewareHandler<{ Variables: RequestVariables }> {
  return async (c, next) => {
    const incoming = c.req.header('x-request-id')?.trim();
    const requestId = incoming && incoming.length > 0 ? incoming : randomUUID();
    c.set('requestId', requestId);
    c.header('x-request-id', requestId);
    const started = Date.now();
    try {
      await next();
    } finally {
      log('info', 'access', {
        requestId,
        method: c.req.method,
        path: c.req.path,
        status: c.res.status,
        ms: Date.now() - started,
      });
    }
  };
}
