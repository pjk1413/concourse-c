/**
 * Live RLS checks against local Supabase.
 *
 * Opt in with RUN_RLS_INTEGRATION=1 after a healthy `pnpm --filter @concourse/db reset`.
 * Otherwise skips with a clear message (Docker/Supabase unavailable or not requested).
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const DB_URL = process.env.SUPABASE_DB_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';
const WANT_LIVE = process.env.RUN_RLS_INTEGRATION === '1';

function dockerAvailable(): boolean {
  try {
    execFileSync('docker', ['info'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function supabaseCliAvailable(): boolean {
  try {
    return spawnSync('supabase', ['--version'], { encoding: 'utf8' }).status === 0;
  } catch {
    return false;
  }
}

function skipNotice(message: string) {
  process.stderr.write(`${message}\n`);
}

const dockerOk = dockerAvailable();
const cliOk = supabaseCliAvailable();
const canAttempt = WANT_LIVE && dockerOk && cliOk;
const describeRls = canAttempt ? describe : describe.skip;

if (!WANT_LIVE) {
  skipNotice('Skipping RLS integration suite: set RUN_RLS_INTEGRATION=1 after `pnpm --filter @concourse/db reset` to run live checks.');
} else if (!dockerOk) {
  skipNotice('Skipping RLS integration suite: Docker is unavailable.');
} else if (!cliOk) {
  skipNotice('Skipping RLS integration suite: supabase CLI is not installed.');
}

describeRls('RLS integration (local Supabase)', () => {
  const admin = new pg.Client({ connectionString: DB_URL });
  const userA = randomUUID();
  const userB = randomUUID();
  let tripA: string;
  let tripB: string;

  beforeAll(async () => {
    await admin.connect();
    const tables = await admin.query(
      `select 1 from information_schema.tables
       where table_schema = 'public' and table_name = 'origins'`,
    );
    const confirmed = await admin.query(
      `select 1 from information_schema.columns
       where table_schema = 'auth' and table_name = 'users' and column_name = 'email_confirmed_at'`,
    );
    if (tables.rowCount !== 1 || confirmed.rowCount !== 1) {
      await admin.end().catch(() => undefined);
      throw new Error(
        'Local Supabase DB is not ready (migrations/seed missing). Run `pnpm --filter @concourse/db start` then `pnpm --filter @concourse/db reset`.',
      );
    }

    await admin.query('begin');
    for (const [id, email] of [
      [userA, 'user-a@example.com'],
      [userB, 'user-b@example.com'],
    ] as const) {
      await admin.query(
        `insert into auth.users (
           instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
           raw_app_meta_data, raw_user_meta_data, created_at, updated_at
         ) values (
           '00000000-0000-0000-0000-000000000000', $1::uuid, 'authenticated', 'authenticated', $2,
           crypt('password', gen_salt('bf')), now(),
           '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now()
         ) on conflict (id) do nothing`,
        [id, email],
      );
    }
    await admin.query(
      `insert into public.profiles (user_id, display_name) values ($1, 'A'), ($2, 'B')
       on conflict (user_id) do nothing`,
      [userA, userB],
    );
    const a = await admin.query(
      `insert into public.trips (user_id, destination, origin, start_date, end_date, party_size)
       values ($1, 'denver', 'STL', current_date + 14, current_date + 16, 2)
       returning id`,
      [userA],
    );
    const b = await admin.query(
      `insert into public.trips (user_id, destination, origin, start_date, end_date, party_size)
       values ($1, 'nashville', 'STL', current_date + 21, current_date + 23, 1)
       returning id`,
      [userB],
    );
    tripA = a.rows[0].id as string;
    tripB = b.rows[0].id as string;
    await admin.query('commit');
  });

  afterAll(async () => {
    await admin.end().catch(() => undefined);
  });

  async function asRole(role: 'anon' | 'authenticated', claims: Record<string, unknown> | null, sql: string, params: unknown[] = []) {
    const client = new pg.Client({ connectionString: DB_URL });
    await client.connect();
    try {
      await client.query('begin');
      await client.query(`select set_config('role', $1, true)`, [role]);
      await client.query(`set local role ${role}`);
      if (claims) {
        await client.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify(claims)]);
        if (typeof claims.sub === 'string') {
          await client.query(`select set_config('request.jwt.claim.sub', $1, true)`, [claims.sub]);
        }
        if (typeof claims.role === 'string') {
          await client.query(`select set_config('request.jwt.claim.role', $1, true)`, [claims.role]);
        }
      }
      const result = await client.query(sql, params);
      await client.query('commit');
      return result;
    } catch (err) {
      await client.query('rollback').catch(() => undefined);
      throw err;
    } finally {
      await client.end();
    }
  }

  it('anon cannot read ops.*', async () => {
    await expect(asRole('anon', { role: 'anon' }, 'select count(*)::int as n from ops.partner_links')).rejects.toThrow(
      /permission denied|does not exist/i,
    );
  });

  it('anon can read published manifests but not drafts', async () => {
    const published = await asRole('anon', { role: 'anon' }, `select status from public.daily_manifests where status = 'published'`);
    expect(published.rowCount).toBeGreaterThan(0);
    const drafts = await asRole('anon', { role: 'anon' }, `select status from public.daily_manifests where status = 'draft'`);
    expect(drafts.rowCount).toBe(0);
  });

  it("user A cannot read user B's trips", async () => {
    const claims = { sub: userA, role: 'authenticated', aal: 'aal1' };
    const mine = await asRole('authenticated', claims, 'select id from public.trips where id = $1', [tripA]);
    expect(mine.rowCount).toBe(1);
    const theirs = await asRole('authenticated', claims, 'select id from public.trips where id = $1', [tripB]);
    expect(theirs.rowCount).toBe(0);
  });

  it('tower_admin without aal2 cannot read draft manifests', async () => {
    const claims = {
      sub: userA,
      role: 'authenticated',
      aal: 'aal1',
      app_metadata: { role: 'tower_admin' },
    };
    const drafts = await asRole('authenticated', claims, `select status from public.daily_manifests where status = 'draft'`);
    expect(drafts.rowCount).toBe(0);
  });

  it('tower_admin with aal2 can read draft manifests', async () => {
    const claims = {
      sub: userA,
      role: 'authenticated',
      aal: 'aal2',
      app_metadata: { role: 'tower_admin' },
    };
    const drafts = await asRole('authenticated', claims, `select status from public.daily_manifests where status = 'draft'`);
    expect(drafts.rowCount).toBeGreaterThan(0);
  });
});
