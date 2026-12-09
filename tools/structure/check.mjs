#!/usr/bin/env node
// Structural invariants for the whole monorepo. Every failure says how to fix it.
// Run: pnpm test:structure   (also runs in the pre-commit hook and CI)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..', '..');
const failures = [];
const fail = (file, rule, fix) => failures.push(`✗ ${relative(ROOT, file) || file}\n    rule: ${rule}\n    fix:  ${fix}`);

function walk(dir, exts, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (
      ['node_modules', '.next', 'out', 'dist', '.venv', '.turbo', '__pycache__', '.mypy_cache', '.ruff_cache', '.pytest_cache'].includes(
        name,
      )
    )
      continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, exts, out);
    else if (exts.some((e) => p.endsWith(e))) out.push(p);
  }
  return out;
}
const imports = (src) =>
  [...src.matchAll(/(?:import|export)[^'"]*?from\s+['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => m[1] ?? m[2]);

// ── 1. Allowed dependency edges between workspaces (ARCHITECTURE.md § Dependency rules) ──
const RULES = {
  'packages/contracts': { allow: ['zod'], deny: ['@concourse/', 'react', 'hono', 'next'] },
  'packages/ui': { allow: ['react'], deny: ['@concourse/', 'hono', 'next', 'zod'] },
  'packages/db': { allow: [], deny: ['@concourse/', 'react', 'hono', 'next'] },
  'apps/api': { allow: [], deny: ['@concourse/ui', 'react', 'next', '@supabase/supabase-js/dist'] },
  'apps/web': { allow: [], deny: ['hono', '@hono/'] },
  'apps/tower': { allow: [], deny: ['hono', '@hono/'] },
};
for (const [ws, rule] of Object.entries(RULES)) {
  for (const f of walk(join(ROOT, ws, 'src'), ['.ts', '.tsx'])) {
    for (const spec of imports(readFileSync(f, 'utf8'))) {
      const bad = rule.deny.find((d) => spec === d || spec.startsWith(d));
      if (bad)
        fail(
          f,
          `${ws} may not import "${spec}"`,
          'Move shared code into packages/contracts (types/schemas) or packages/ui (components), or call the API. See ARCHITECTURE.md.',
        );
      if (spec.includes(`apps${sep}`) || /(^|\/)apps\//.test(spec) || spec.startsWith('../../')) {
        if (spec.startsWith('../../') && !spec.includes('apps/')) continue;
        fail(f, `cross-app import "${spec}"`, 'Apps never import each other. Share through a package or an HTTP contract.');
      }
    }
  }
}

// ── 2. API domain layering: types (contracts) → repo → service → routes; no cross-domain internals ──
const domainsDir = join(ROOT, 'apps/api/src/domains');
const LAYER = { repo: 0, service: 1, routes: 2 };
for (const f of walk(domainsDir, ['.ts'])) {
  const [domain, file] = relative(domainsDir, f).split(sep);
  const layer = LAYER[file?.replace('.ts', '')];
  for (const spec of imports(readFileSync(f, 'utf8'))) {
    if (!spec.startsWith('.')) continue;
    const target = spec.split('/').pop();
    if (layer !== undefined && LAYER[target] !== undefined && LAYER[target] > layer) {
      fail(f, `${file} imports a higher layer ("${spec}")`, 'Layers flow repo → service → routes. Move the shared piece down a layer.');
    }
    if (spec.startsWith('../') && !spec.startsWith('../../platform')) {
      fail(
        f,
        `domain "${domain}" reaches into another domain ("${spec}")`,
        'Domains talk through services passed in by src/app.ts, never by importing each other.',
      );
    }
  }
}

// ── 3. Design tokens only: no raw colours in app code ──
for (const f of walk(join(ROOT, 'apps'), ['.css', '.tsx', '.ts'])) {
  if (f.includes(`${sep}worker${sep}`)) continue;
  const src = readFileSync(f, 'utf8');
  const m = src.match(/#[0-9a-fA-F]{3,8}\b(?![\w-])/);
  if (m && !/^#\d+$/.test(m[0]))
    fail(
      f,
      `raw colour ${m[0]}`,
      'Use a token: var(--ink), var(--amber), … (packages/ui/tokens.json). New colour? Add it to tokens.json with a usage note.',
    );
}

// ── 4. Outbound links only through /out/:linkId ──
const PARTNER_HOSTS =
  /\b(expedia\.com|travelpayouts\.com|aviasales\.|viator\.com|kayak\.com|booking\.com|discovercars\.com|getyourguide\.com|tiqets\.com)/i;
for (const f of walk(join(ROOT, 'apps/web/src'), ['.ts', '.tsx']).concat(walk(join(ROOT, 'apps/tower/src'), ['.ts', '.tsx']))) {
  const m = readFileSync(f, 'utf8').match(PARTNER_HOSTS);
  if (m)
    fail(
      f,
      `partner host "${m[0]}" in client code`,
      'Link to `${API_BASE}/out/<linkId>` instead. Targets live in ops.partner_links (spec 025).',
    );
}

// ── 5. Worker stays outside customer data and never holds DB keys ──
for (const f of walk(join(ROOT, 'apps/worker/src'), ['.py'])) {
  const src = readFileSync(f, 'utf8');
  if (/\bsupabase\b|service_role|SERVICE_ROLE/i.test(src))
    fail(
      f,
      'worker references Supabase or a service-role key',
      'The worker publishes only through POST /internal/publish with its machine token (spec 012).',
    );
  if (/from \.\.?cli import|from concourse_worker\.cli import/.test(src) && !f.endsWith('cli.py'))
    fail(f, 'job imports the CLI', 'Jobs are plain functions; only cli.py wires them.');
}

// ── 6. File size ──
for (const f of walk(join(ROOT, 'apps'), ['.ts', '.tsx', '.py']).concat(walk(join(ROOT, 'packages'), ['.ts', '.tsx']))) {
  const n = readFileSync(f, 'utf8').split('\n').length;
  if (n > 400) fail(f, `${n} lines (limit 400)`, 'Split by responsibility; agents edit small files more reliably.');
}

// ── 7. Contract JSON Schemas are fresh (the worker validates against them) ──
try {
  const tmp = mkdtempSync(join(tmpdir(), 'schemas-'));
  execFileSync('pnpm', ['--silent', '--filter', '@concourse/contracts', 'exec', 'tsx', 'scripts/export-json-schema.ts'], {
    cwd: ROOT,
    env: { ...process.env, SCHEMAS_OUT_DIR: tmp },
    stdio: 'pipe',
  });
  for (const name of readdirSync(tmp)) {
    const committed = join(ROOT, 'packages/contracts/schemas', name);
    if (!existsSync(committed) || readFileSync(committed, 'utf8') !== readFileSync(join(tmp, name), 'utf8')) {
      fail(committed, 'JSON Schema is stale', 'Run: pnpm --filter @concourse/contracts build, and commit packages/contracts/schemas/.');
    }
  }
} catch (e) {
  fail(
    join(ROOT, 'packages/contracts'),
    `could not export schemas: ${String(e).slice(0, 200)}`,
    'Run pnpm install, then pnpm --filter @concourse/contracts build.',
  );
}

// ── 8. Specs have the sections agents rely on ──
const REQUIRED = ['## Status', '## Linear', '## Lane', '## Depends on', '## Owns paths', '## Acceptance criteria', '## Verification'];
const specsDir = join(ROOT, 'specs');
for (const d of existsSync(specsDir) ? readdirSync(specsDir) : []) {
  const p = join(specsDir, d, 'spec.md');
  if (!/^\d{3}-/.test(d)) continue;
  if (!existsSync(p)) {
    fail(join(specsDir, d), 'spec folder without spec.md', 'Copy specs/_template/spec.md.');
    continue;
  }
  const src = readFileSync(p, 'utf8');
  for (const h of REQUIRED)
    if (!src.includes(h))
      fail(p, `missing section "${h}"`, 'Use specs/_template/spec.md; every section is required (write "none" if empty).');
}

// ── 9. AGENTS.md stays a map, not a manual ──
const agents = join(ROOT, 'AGENTS.md');
if (existsSync(agents) && readFileSync(agents, 'utf8').split('\n').length > 130)
  fail(agents, 'AGENTS.md over 130 lines', 'Move detail into docs/ and link to it.');

if (failures.length) {
  console.error(`Structure check: ${failures.length} problem(s)\n\n${failures.join('\n\n')}\n`);
  process.exit(1);
}
console.log('Structure check: all invariants hold.');
