# Progress

## Current verified state
- Start: `./init.sh` then `pnpm dev` (api :8080, web :3000, tower :3001).
- Verify: `./init.sh` (pnpm verify + worker ruff/mypy/pytest). E2E: `pnpm --filter @concourse/web build && pnpm test:e2e`.
- Highest-priority unfinished work: spec 001 contracts-v1 (critical path); Wave 1 READY: 001, 002, 004, 005, 007.
- Blocker: spec 000 (Gate 0) is human-owned and blocks any public price or partner link.

Per-spec progress lives in `specs/NNN-*/progress.md`. This file records repo-wide milestones only (Patrick or the integrating agent edits it).

## Log
- 2026-12-09 · Claude · Harness initialization. Built: packages/ui (tokens light/dark, 14 components, contrast test 42/42), packages/contracts (7 schemas, JSON Schema export, 6 tests), packages/db (initial migration, RLS static tests 37/37), apps/api (origins slice, 4 tests, bundled build smoke-tested), apps/web (static export, theme boot, departure form, e2e 2/2 against Chrome), apps/tower (static shell), apps/worker (store/checkpoints/contracts, 4 tests, ruff + mypy strict clean), structure check (9 invariants, all hold), 32 specs, CI. Sensor proofs recorded below.
- 2026-12-09 · Claude · Verification: `./init.sh` from a clean install passed (ui 42, contracts 6, db 37, api 4 tests; structure check clean; worker ruff/mypy/pytest 4 passed). E2E `pnpm test:e2e` 2/2 against Chrome (CHROME_PATH). Sensor proof: added `#ff0000` to web CSS, a `repo → routes` import and a `console.log` in the API → structure check failed on both with fix messages and Biome flagged noConsole; reverted → all green.
