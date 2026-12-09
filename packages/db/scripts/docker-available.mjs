#!/usr/bin/env node
import { execFileSync } from 'node:child_process';

/** True when the Docker daemon answers `docker info`. */
export function dockerAvailable() {
  try {
    execFileSync('docker', ['info'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

export function requireDocker(action) {
  if (dockerAvailable()) return;
  console.error(`Skipping ${action}: Docker is unavailable. Start Docker, then re-run.`);
  process.exit(0);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exit(dockerAvailable() ? 0 : 1);
}
