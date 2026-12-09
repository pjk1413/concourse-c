#!/usr/bin/env node
/**
 * Run a supabase CLI command from packages/db. Requires Docker.
 * Usage: node scripts/supabase-run.mjs start|stop|status|db reset|gen types ...
 * Exit 0 with a clear message when Docker is missing (so CI can skip cleanly).
 */
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dockerAvailable } from './docker-available.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const label = args.join(' ') || 'supabase';

if (!dockerAvailable()) {
  process.stderr.write(`Skipping \`supabase ${label}\`: Docker is unavailable.\n`);
  process.exit(0);
}

const bin = process.env.SUPABASE_BIN || 'supabase';
const result = spawnSync(bin, args, { cwd: root, stdio: 'inherit', env: process.env });
if (result.error) {
  process.stderr.write(`${result.error.message}\n`);
  process.exit(1);
}
process.exit(result.status ?? 1);
