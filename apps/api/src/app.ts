import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { OriginsRepo } from './domains/origins/repo';
import { originsRoutes } from './domains/origins/routes';
import { originsService } from './domains/origins/service';
import type { Config } from './platform/config';
import { toErrorResponse } from './platform/errors';
import type { Logger } from './platform/log';
import { rateLimit } from './platform/rate-limit';
import { type RequestVariables, requestContext } from './platform/request';

export interface Deps {
  config: Config;
  log: Logger;
  originsRepo: OriginsRepo;
}

type AppVariables = RequestVariables;

/** Runtime layer: wires services to routes. Add a domain = add its routes here (see ARCHITECTURE.md). */
export function createApp(deps: Deps) {
  const app = new Hono<{ Variables: AppVariables }>();
  app.use('*', requestContext(deps.log));
  app.use('*', cors({ origin: deps.config.ALLOWED_ORIGINS.split(','), allowMethods: ['GET', 'POST'] }));
  app.use('/v1/*', rateLimit({ windowMs: deps.config.RATE_LIMIT_WINDOW_MS, max: deps.config.RATE_LIMIT_MAX }));
  app.use('/out/*', rateLimit({ windowMs: deps.config.RATE_LIMIT_WINDOW_MS, max: deps.config.RATE_LIMIT_MAX }));
  app.get('/health', (c) => c.json({ ok: true }));
  app.route('/v1/origins', originsRoutes(originsService(deps.originsRepo)));
  app.onError((err, c) => {
    const { status, body } = toErrorResponse(err);
    deps.log('error', 'request_error', {
      requestId: c.get('requestId'),
      path: c.req.path,
      status,
      error: body.error,
    });
    return c.json(body, status);
  });
  return app;
}
