import { createApp } from '../src/app';
import { DEV_ORIGINS, memoryOriginsRepo, supabaseOriginsRepo } from '../src/domains/origins/repo';
import { loadConfig } from '../src/platform/config';
import { silentLogger } from '../src/platform/log';
import type { ServiceClient } from '../src/platform/supabase';

const app = createApp({
  config: loadConfig({ NODE_ENV: 'test' }),
  log: silentLogger,
  originsRepo: memoryOriginsRepo(DEV_ORIGINS),
});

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

describe('supabaseOriginsRepo', () => {
  it('maps seed-shaped rows and filters via query', async () => {
    const client = {
      from() {
        return {
          select() {
            return {
              eq: async () => ({
                data: [
                  { iata: 'STL', city: 'St. Louis', time_zone: 'America/Chicago', enabled: true },
                  { iata: 'MCI', city: 'Kansas City', time_zone: 'America/Chicago', enabled: true },
                  { iata: 'ORD', city: 'Chicago', time_zone: 'America/Chicago', enabled: true },
                ],
                error: null,
              }),
            };
          },
        };
      },
    } as unknown as ServiceClient;

    const rows = await supabaseOriginsRepo(client).listEnabled();
    expect(rows.map((r) => r.iata).sort()).toEqual(['MCI', 'ORD', 'STL']);
    expect(rows.every((r) => r.timeZone.startsWith('America/'))).toBe(true);
  });

  it('surfaces storage failures without leaking vendor details', async () => {
    const client = {
      from() {
        return {
          select() {
            return {
              eq: async () => ({ data: null, error: { message: 'relation boom', details: 'secret' } }),
            };
          },
        };
      },
    } as unknown as ServiceClient;

    await expect(supabaseOriginsRepo(client).listEnabled()).rejects.toThrow('origins_storage_failed');
  });
});

describe('GET /v1/origins against supabase seed shape', () => {
  it('serves enabled seed airports through the app', async () => {
    const client = {
      from() {
        return {
          select() {
            return {
              eq: async () => ({
                data: [
                  { iata: 'STL', city: 'St. Louis', time_zone: 'America/Chicago', enabled: true },
                  { iata: 'MCI', city: 'Kansas City', time_zone: 'America/Chicago', enabled: true },
                  { iata: 'ORD', city: 'Chicago', time_zone: 'America/Chicago', enabled: true },
                ],
                error: null,
              }),
            };
          },
        };
      },
    } as unknown as ServiceClient;

    const supabaseApp = createApp({
      config: loadConfig({ NODE_ENV: 'test' }),
      log: silentLogger,
      originsRepo: supabaseOriginsRepo(client),
    });
    const res = await supabaseApp.request('/v1/origins');
    expect(res.status).toBe(200);
    const body = (await res.json()) as { origins: { iata: string; city: string }[] };
    expect(body.origins.map((o) => o.iata)).toEqual(['ORD', 'MCI', 'STL']);
  });
});
