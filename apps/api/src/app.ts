import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { OriginsRepo } from './domains/origins/repo';
import { originsRoutes } from './domains/origins/routes';
import { originsService } from './domains/origins/service';
import type { Config } from './platform/config';
import type { Logger } from './platform/log';

export interface Deps {
  config: Config;
  log: Logger;
  originsRepo: OriginsRepo;
}

/** Runtime layer: wires services to routes. Add a domain = add its routes here (see ARCHITECTURE.md). */
export function createApp(deps: Deps) {
  const app = new Hono();
  app.use('*', cors({ origin: deps.config.ALLOWED_ORIGINS.split(','), allowMethods: ['GET', 'POST'] }));
  app.get('/health', (c) => c.json({ ok: true }));
  app.route('/v1/origins', originsRoutes(originsService(deps.originsRepo)));
  app.onError((err, c) => {
    deps.log('error', 'unhandled', { path: c.req.path, err: String(err) });
    return c.json({ error: 'internal' }, 500);
  });
  return app;
}
