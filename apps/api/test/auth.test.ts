import { ApiError } from '@concourse/contracts';
import { Hono } from 'hono';
import { SignJWT } from 'jose';
import { type AuthVariables, machine, towerAdmin, traveler } from '../src/platform/auth';
import { loadConfig } from '../src/platform/config';
import { toErrorResponse } from '../src/platform/errors';

const JWT_SECRET = 'test-supabase-jwt-secret-32chars!!';
const WORKER_TOKEN = 'worker-token-16ch';

const config = loadConfig({
  NODE_ENV: 'test',
  SUPABASE_JWT_SECRET: JWT_SECRET,
  WORKER_TOKEN,
});

async function sign(claims: Record<string, unknown>, exp: string | number = '2h'): Promise<string> {
  return new SignJWT(claims)
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(claims.sub ?? 'user-1'))
    .setExpirationTime(exp)
    .sign(new TextEncoder().encode(JWT_SECRET));
}

function mount(guard: 'traveler' | 'towerAdmin' | 'machine'): Hono<{ Variables: AuthVariables }> {
  const app = new Hono<{ Variables: AuthVariables }>();
  const mw = guard === 'traveler' ? traveler(config) : guard === 'towerAdmin' ? towerAdmin(config) : machine(config);
  app.onError((err, c) => {
    const { status, body } = toErrorResponse(err);
    return c.json(body, status);
  });
  app.get('/protected', mw, (c) => c.json({ ok: true }));
  return app;
}

async function bodyOf(res: Response) {
  const json = await res.json();
  return ApiError.parse(json);
}

describe('traveler auth', () => {
  const app = mount('traveler');

  it('rejects a missing token', async () => {
    const res = await app.request('/protected');
    expect(res.status).toBe(401);
    expect((await bodyOf(res)).error).toBe('unauthorized');
  });

  it('rejects an expired token', async () => {
    const token = await sign({ role: 'authenticated', sub: 'u1' }, 0);
    const res = await app.request('/protected', { headers: { authorization: `Bearer ${token}` } });
    expect(res.status).toBe(401);
    expect((await bodyOf(res)).message).toMatch(/expir/i);
  });

  it('rejects a wrong-role token', async () => {
    const token = await sign({ role: 'anon', sub: 'u1' });
    const res = await app.request('/protected', { headers: { authorization: `Bearer ${token}` } });
    expect(res.status).toBe(403);
    expect((await bodyOf(res)).error).toBe('forbidden');
  });

  it('accepts an authenticated traveler JWT', async () => {
    const token = await sign({ role: 'authenticated', sub: 'u1' });
    const res = await app.request('/protected', { headers: { authorization: `Bearer ${token}` } });
    expect(res.status).toBe(200);
  });
});

describe('towerAdmin auth', () => {
  const app = mount('towerAdmin');

  it('rejects a missing token', async () => {
    const res = await app.request('/protected');
    expect(res.status).toBe(401);
    expect((await bodyOf(res)).error).toBe('unauthorized');
  });

  it('rejects an expired token', async () => {
    const token = await sign({ role: 'authenticated', sub: 'admin-1', aal: 'aal2', app_metadata: { role: 'tower_admin' } }, 0);
    const res = await app.request('/protected', { headers: { authorization: `Bearer ${token}` } });
    expect(res.status).toBe(401);
    expect((await bodyOf(res)).message).toMatch(/expir/i);
  });

  it('rejects a wrong-role token (traveler without tower_admin)', async () => {
    const token = await sign({ role: 'authenticated', sub: 'u1', aal: 'aal2' });
    const res = await app.request('/protected', { headers: { authorization: `Bearer ${token}` } });
    expect(res.status).toBe(403);
    expect((await bodyOf(res)).error).toBe('forbidden');
  });

  it('rejects tower_admin without aal2', async () => {
    const token = await sign({
      role: 'authenticated',
      sub: 'admin-1',
      aal: 'aal1',
      app_metadata: { role: 'tower_admin' },
    });
    const res = await app.request('/protected', { headers: { authorization: `Bearer ${token}` } });
    expect(res.status).toBe(403);
    expect((await bodyOf(res)).message).toMatch(/MFA/i);
  });

  it('accepts tower_admin with aal2', async () => {
    const token = await sign({
      role: 'authenticated',
      sub: 'admin-1',
      aal: 'aal2',
      app_metadata: { role: 'tower_admin' },
    });
    const res = await app.request('/protected', { headers: { authorization: `Bearer ${token}` } });
    expect(res.status).toBe(200);
  });
});

describe('machine auth', () => {
  const app = mount('machine');

  it('rejects a missing token', async () => {
    const res = await app.request('/protected');
    expect(res.status).toBe(401);
    expect((await bodyOf(res)).error).toBe('unauthorized');
  });

  it('rejects an expired/rotated token (wrong secret value)', async () => {
    // Machine tokens are static shared secrets; a rotated/old value is treated as expired credentials.
    const res = await app.request('/protected', { headers: { authorization: 'Bearer old-rotated-token!!' } });
    expect(res.status).toBe(401);
    expect((await bodyOf(res)).error).toBe('unauthorized');
  });

  it('rejects a wrong-role / wrong token', async () => {
    const res = await app.request('/protected', { headers: { authorization: 'Bearer not-the-worker-token' } });
    expect(res.status).toBe(401);
    expect((await bodyOf(res)).message).toMatch(/machine/i);
  });

  it('accepts the configured worker token', async () => {
    const res = await app.request('/protected', { headers: { authorization: `Bearer ${WORKER_TOKEN}` } });
    expect(res.status).toBe(200);
  });
});
