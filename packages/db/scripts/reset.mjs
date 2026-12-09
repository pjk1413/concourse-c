#!/usr/bin/env node
/**
 * Fresh local DB: start Supabase if needed, then db reset (migrations + seed).
 * Skips with a clear message when Docker is unavailable.
 */
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dockerAvailable } from './docker-available.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const bin = process.env.SUPABASE_BIN || 'supabase';

if (!dockerAvailable()) {
  process.stderr.write('Skipping `db reset`: Docker is unavailable.\n');
  process.exit(0);
}

function run(args) {
  const result = spawnSync(bin, args, { cwd: root, stdio: 'inherit', env: process.env });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

const status = spawnSync(bin, ['status'], { cwd: root, encoding: 'utf8', env: process.env });
if (status.status !== 0) {
  process.stderr.write('Local Supabase is not running; starting…\n');
  const startCode = run(['start']);
  if (startCode !== 0) process.exit(startCode);
}

process.exit(run(['db', 'reset']));
