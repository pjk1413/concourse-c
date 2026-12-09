// Sensor: static checks over the migrations, so RLS mistakes fail before any database exists.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..');
const dir = join(root, 'supabase', 'migrations');
const sql = readdirSync(dir)
  .filter((f) => f.endsWith('.sql'))
  .sort()
  .map((f) => readFileSync(join(dir, f), 'utf8'))
  .join('\n');
const tables = [...sql.matchAll(/create table (\w+\.\w+)/g)].map((m) => m[1] as string);
const seed = readFileSync(join(root, 'supabase', 'seed.sql'), 'utf8');

describe('migrations', () => {
  it('declare at least one table', () => expect(tables.length).toBeGreaterThan(0));
  it.each(tables)('%s enables row level security', (t) => {
    expect(sql, `Add: alter table ${t} enable row level security;`).toContain(`alter table ${t} enable row level security`);
  });
  it.each(tables.filter((t) => t.startsWith('public.')))('%s has at least one policy (public tables are client-visible)', (t) => {
    expect(sql, `Add a "create policy ... on ${t}" or move the table to the ops schema`).toMatch(
      new RegExp(`create policy \\w+ on ${t.replace('.', '\\.')}`),
    );
  });
  it('gives anon and authenticated no access to ops', () => {
    expect(sql).toContain('revoke all on schema ops from anon, authenticated');
  });
});

describe('local supabase foundation', () => {
  it('has config.toml for local dev', () => {
    expect(existsSync(join(root, 'supabase', 'config.toml'))).toBe(true);
  });
  it('seeds 3 origins, 5 destinations, neighborhoods, and a published manifest', () => {
    expect(seed).toMatch(/'STL'/);
    expect(seed).toMatch(/'MCI'/);
    expect(seed).toMatch(/'ORD'/);
    expect(seed).toMatch(/'denver'/);
    expect(seed).toMatch(/'nashville'/);
    expect(seed).toMatch(/'austin'/);
    expect(seed).toMatch(/'minneapolis'/);
    expect(seed).toMatch(/'new-orleans'/);
    expect(seed).toMatch(/insert into public\.neighborhoods/);
    expect(seed).toMatch(/status',\s*'published'|status = 'published'|'published'/);
  });
  it('commits generated Database types', () => {
    const types = readFileSync(join(root, 'types.gen.ts'), 'utf8');
    expect(types).toMatch(/export type Database = \{/);
    expect(types).toMatch(/ops:\s*\{/);
    expect(types).toMatch(/trips:/);
  });
});
