#!/usr/bin/env node
// Prints the spec board from each specs/NNN-*/spec.md (the only place status lives). Run: pnpm specs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(fileURLToPath(import.meta.url), '..', '..', '..', 'specs');
const field = (src, h) => (src.split(`## ${h}\n`)[1] ?? '').split('\n')[0].trim();
const rows = readdirSync(dir)
  .filter((d) => /^\d{3}-/.test(d) && existsSync(join(dir, d, 'spec.md')))
  .map((d) => {
    const src = readFileSync(join(dir, d, 'spec.md'), 'utf8');
    return {
      id: d.slice(0, 3),
      title: src.split('\n')[0].replace(/^# \d+ · /, ''),
      status: field(src, 'Status'),
      wave: field(src, 'Wave'),
      lane: field(src, 'Lane'),
      deps: field(src, 'Depends on'),
      linear: field(src, 'Linear'),
    };
  });
const done = new Set(rows.filter((r) => r.status === 'done').map((r) => r.id));
const ready = (r) => r.status === 'not_started' && (r.deps === 'none' || r.deps.split(',').every((d) => done.has(d.trim())));
console.log('id  wave lane        status              ready  linear  title');
for (const r of rows)
  console.log(
    `${r.id} ${r.wave.padEnd(4)} ${r.lane.padEnd(11)} ${r.status.padEnd(19)} ${ready(r) ? 'READY' : '     '}  ${r.linear.padEnd(7)} ${r.title}`,
  );
