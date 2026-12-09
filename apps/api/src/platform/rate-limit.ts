import type { MiddlewareHandler } from 'hono';
import { rateLimited } from './errors';

type Bucket = { count: number; resetAt: number };

/** Simple fixed-window per-IP limiter for public /v1 and /out surfaces. */
export function rateLimit(opts: { windowMs: number; max: number; store?: Map<string, Bucket> }): MiddlewareHandler {
  const store = opts.store ?? new Map<string, Bucket>();
  return async (c, next) => {
    const ip =
      c.req.header('x-forwarded-for')?.split(',')[0]?.trim() || c.req.header('cf-connecting-ip') || c.req.header('x-real-ip') || 'unknown';
    const key = `${ip}:${c.req.path.split('/').slice(0, 2).join('/') || '/'}`;
    const now = Date.now();
    let bucket = store.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + opts.windowMs };
      store.set(key, bucket);
    }
    bucket.count += 1;
    if (bucket.count > opts.max) {
      throw rateLimited();
    }
    await next();
  };
}
