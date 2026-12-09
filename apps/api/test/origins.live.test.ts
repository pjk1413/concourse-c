/**
 * Live check: GET /v1/origins against local Supabase seed.
 * Opt in with RUN_API_SUPABASE=1 after `pnpm --filter @concourse/db reset`.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { createApp } from '../src/app';
import { supabaseOriginsRepo } from '../src/domains/origins/repo';
import { loadConfig } from '../src/platform/config';
import { silentLogger } from '../src/platform/log';
import { createServiceClient } from '../src/platform/supabase';

const WANT = process.env.RUN_API_SUPABASE === '1';

function dockerOk(): boolean {
  try {
    execFileSync('docker', ['info'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function supabaseOk(): boolean {
  try {
    return spawnSync('supabase', ['--version'], { encoding: 'utf8' }).status === 0;
  } catch {
    return false;
  }
}

const canRun = WANT && dockerOk() && supabaseOk() && Boolean(process.env.SUPABASE_URL) && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
const describeLive = canRun ? describe : describe.skip;

if (!WANT) {
  process.stderr.write('Skipping live Supabase origins suite: set RUN_API_SUPABASE=1 with local Supabase env to run.\n');
} else if (!dockerOk()) {
  process.stderr.write('Skipping live Supabase origins suite: Docker unavailable.\n');
} else if (!supabaseOk()) {
  process.stderr.write('Skipping live Supabase origins suite: supabase CLI missing.\n');
}

describeLive('GET /v1/origins (local Supabase seed)', () => {
  it('returns the three seeded enabled origins', async () => {
    const config = loadConfig({
      NODE_ENV: 'test',
      DATA_SOURCE: 'supabase',
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    });
    const app = createApp({
      config,
      log: silentLogger,
      originsRepo: supabaseOriginsRepo(createServiceClient(config)),
    });
    const res = await app.request('/v1/origins');
    expect(res.status).toBe(200);
    const body = (await res.json()) as { origins: { iata: string }[] };
    expect(body.origins.map((o) => o.iata).sort()).toEqual(['MCI', 'ORD', 'STL']);
  });
});
