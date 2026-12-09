import { createApp } from '../src/app';
import { DEV_ORIGINS, memoryOriginsRepo } from '../src/domains/origins/repo';
import { loadConfig } from '../src/platform/config';
import { silentLogger } from '../src/platform/log';

const app = createApp({ config: loadConfig({ NODE_ENV: 'test' }), log: silentLogger, originsRepo: memoryOriginsRepo(DEV_ORIGINS) });

describe('GET /v1/origins', () => {
  it('returns only enabled origins, sorted by city', async () => {
    const res = await app.request('/v1/origins');
    expect(res.status).toBe(200);
    const body = (await res.json()) as { origins: { iata: string }[] };
    expect(body.origins.map((o) => o.iata)).toEqual(['ORD', 'MCI', 'STL']);
  });
  it('is publicly cacheable', async () => {
    const res = await app.request('/v1/origins');
    expect(res.headers.get('cache-control')).toContain('public');
  });
});

describe('boundaries', () => {
  it('rejects malformed origin rows at the repo boundary', () => {
    expect(() => memoryOriginsRepo([{ iata: 'stl', city: 'x', timeZone: 'y', enabled: true }])).toThrow(/IATA/);
  });
  it('refuses to start against Supabase without credentials', () => {
    expect(() => loadConfig({ DATA_SOURCE: 'supabase' })).toThrow(/SUPABASE_URL/);
  });
});
