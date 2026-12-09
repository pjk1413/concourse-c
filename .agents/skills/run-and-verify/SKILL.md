---
name: run-and-verify
description: Start Concourse C locally and prove a change works, with evidence for the spec's progress log.
---
1. `./init.sh` (must pass first).
2. `pnpm dev` → api http://localhost:8080 (`/health`, `/v1/origins`), web http://localhost:3000, tower http://localhost:3001.
3. Worker: `cd apps/worker && uv run concourse-worker run validate_seed --run-id dev-1` (set `CONCOURSE_DATA_DIR=/tmp/cw` to keep it out of your home dir).
4. Run the spec's Verification commands. For UI: `pnpm --filter @concourse/web build && pnpm test:e2e` (add `CHROME_PATH=/path/to/chrome` if browsers can't download).
5. Paste into `specs/NNN-*/progress.md`: date, commands, pass/fail counts, anything skipped and why.
