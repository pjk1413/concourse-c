import { ApiError } from '@concourse/contracts';
import { createApp } from '../src/app';
import { DEV_ORIGINS, memoryOriginsRepo } from '../src/domains/origins/repo';
import { loadConfig } from '../src/platform/config';
import { AppError, toErrorResponse } from '../src/platform/errors';
import { silentLogger } from '../src/platform/log';

describe('ApiError envelope', () => {
  it('never includes a stack in toErrorResponse', () => {
    const boom = new Error('secret stack detail');
    const shaped = toErrorResponse(boom);
    expect(shaped.status).toBe(500);
    expect(shaped.body).toEqual({ error: 'internal', message: 'Something went wrong' });
    expect(JSON.stringify(shaped.body)).not.toMatch(/stack|secret stack/i);
  });

  it('preserves AppError fields without extras', () => {
    const err = new AppError(404, { error: 'not_found', message: 'Missing', fix: 'Check the id' });
    expect(toErrorResponse(err).body).toEqual({
      error: 'not_found',
      message: 'Missing',
      fix: 'Check the id',
    });
  });
});

describe('HTTP error responses', () => {
  const app = createApp({
    config: loadConfig({ NODE_ENV: 'test', RATE_LIMIT_MAX: '2', RATE_LIMIT_WINDOW_MS: '60000' }),
    log: silentLogger,
    originsRepo: {
      async listEnabled() {
        throw new Error('db exploded with TRACE secret');
      },
    },
  });

  it('returns ApiError without stack when a route throws', async () => {
    const res = await app.request('/v1/origins');
    expect(res.status).toBe(500);
    const body = ApiError.parse(await res.json());
    expect(body.error).toBe('internal');
    expect(JSON.stringify(body)).not.toMatch(/stack|TRACE|exploded/i);
  });

  it('rate-limits /v1 with ApiError', async () => {
    const limited = createApp({
      config: loadConfig({ NODE_ENV: 'test', RATE_LIMIT_MAX: '1', RATE_LIMIT_WINDOW_MS: '60000' }),
      log: silentLogger,
      originsRepo: memoryOriginsRepo(DEV_ORIGINS),
    });
    expect((await limited.request('/v1/origins')).status).toBe(200);
    const res = await limited.request('/v1/origins');
    expect(res.status).toBe(429);
    expect(ApiError.parse(await res.json()).error).toBe('rate_limited');
  });

  it('echoes x-request-id on responses', async () => {
    const okApp = createApp({
      config: loadConfig({ NODE_ENV: 'test' }),
      log: silentLogger,
      originsRepo: memoryOriginsRepo(DEV_ORIGINS),
    });
    const res = await okApp.request('/health', { headers: { 'x-request-id': 'req-test-1' } });
    expect(res.headers.get('x-request-id')).toBe('req-test-1');
  });
});
