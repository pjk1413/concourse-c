// Sensor: static checks over the migrations, so RLS mistakes fail before any database exists.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(__dirname, '..', 'supabase', 'migrations');
const sql = readdirSync(dir)
  .filter((f) => f.endsWith('.sql'))
  .sort()
  .map((f) => readFileSync(join(dir, f), 'utf8'))
  .join('\n');
const tables = [...sql.matchAll(/create table (\w+\.\w+)/g)].map((m) => m[1] as string);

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
