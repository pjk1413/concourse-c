import { Hono } from 'hono';
import type { OriginsService } from './service';

export function originsRoutes(service: OriginsService) {
  const r = new Hono();
  r.get('/', async (c) => {
    c.header('Cache-Control', 'public, max-age=300');
    return c.json({ origins: await service.list() });
  });
  return r;
}
