import { timingSafeEqual } from 'node:crypto';
import type { MiddlewareHandler } from 'hono';
import { jwtVerify } from 'jose';
import type { Config } from './config';
import { forbidden, unauthorized } from './errors';

export type AuthClaims = {
  sub: string;
  role: string;
  aal?: string;
  appRole?: string;
};

export type AuthVariables = {
  auth: AuthClaims;
};

function bearerToken(header: string | undefined): string | null {
  if (!header) return null;
  const [scheme, token, ...rest] = header.split(/\s+/);
  if (scheme?.toLowerCase() !== 'bearer' || !token || rest.length > 0) return null;
  return token;
}

async function verifySupabaseJwt(token: string, secret: string): Promise<AuthClaims> {
  let payload: Record<string, unknown>;
  try {
    const verified = await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: ['HS256'],
    });
    payload = verified.payload as Record<string, unknown>;
  } catch (err) {
    const expired =
      (err instanceof Error && err.name === 'JWTExpired') ||
      (typeof err === 'object' && err !== null && 'code' in err && (err as { code?: string }).code === 'ERR_JWT_EXPIRED');
    throw unauthorized(expired ? 'Token expired' : 'Invalid token', 'Sign in again');
  }

  const sub = typeof payload.sub === 'string' ? payload.sub : '';
  const role = typeof payload.role === 'string' ? payload.role : '';
  if (!sub) throw unauthorized('Invalid token', 'Sign in again');

  const appMeta = (payload.app_metadata ?? {}) as Record<string, unknown>;
  const appRole = typeof appMeta.role === 'string' ? appMeta.role : undefined;
  const aal = typeof payload.aal === 'string' ? payload.aal : undefined;

  return { sub, role, aal, appRole };
}

function requireJwtSecret(config: Config): string {
  if (!config.SUPABASE_JWT_SECRET) {
    throw unauthorized('Auth is not configured', 'Set SUPABASE_JWT_SECRET');
  }
  return config.SUPABASE_JWT_SECRET;
}

/** Traveler session: valid Supabase JWT with role authenticated. */
export function traveler(config: Config): MiddlewareHandler<{ Variables: AuthVariables }> {
  return async (c, next) => {
    const token = bearerToken(c.req.header('authorization'));
    if (!token) throw unauthorized('Missing bearer token', 'Send Authorization: Bearer <jwt>');
    const claims = await verifySupabaseJwt(token, requireJwtSecret(config));
    if (claims.role !== 'authenticated') {
      throw forbidden('Traveler role required', 'Sign in with a traveler account');
    }
    c.set('auth', claims);
    await next();
  };
}

/** Tower admin: traveler JWT plus app_metadata.role=tower_admin and aal2 (MFA). */
export function towerAdmin(config: Config): MiddlewareHandler<{ Variables: AuthVariables }> {
  return async (c, next) => {
    const token = bearerToken(c.req.header('authorization'));
    if (!token) throw unauthorized('Missing bearer token', 'Send Authorization: Bearer <jwt>');
    const claims = await verifySupabaseJwt(token, requireJwtSecret(config));
    if (claims.role !== 'authenticated') {
      throw forbidden('Admin role required', 'Sign in to Tower with MFA');
    }
    if (claims.appRole !== 'tower_admin') {
      throw forbidden('Admin role required', 'Sign in to Tower with MFA');
    }
    if (claims.aal !== 'aal2') {
      throw forbidden('MFA required', 'Complete multi-factor authentication');
    }
    c.set('auth', claims);
    await next();
  };
}

function safeEqualString(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) {
    // Compare against self to keep the work roughly constant-time on length mismatch.
    timingSafeEqual(left, left);
    return false;
  }
  return timingSafeEqual(left, right);
}

/** Worker / machine: shared secret compared in constant time. */
export function machine(config: Config): MiddlewareHandler {
  return async (c, next) => {
    if (!config.WORKER_TOKEN) {
      throw unauthorized('Machine auth is not configured', 'Set WORKER_TOKEN');
    }
    const token = bearerToken(c.req.header('authorization'));
    if (!token) throw unauthorized('Missing bearer token', 'Send Authorization: Bearer <worker-token>');
    if (!safeEqualString(token, config.WORKER_TOKEN)) {
      throw unauthorized('Invalid machine token', 'Use the current worker token');
    }
    await next();
  };
}
