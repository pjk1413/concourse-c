# 002 progress

Append-only log: date, agent, what was done, commands run and results, next step.

## 2026-12-09 — agent
- Claimed: status in_progress, branch `spec/002-db-foundation` (worktree `../cc-002`). Linear left TBD per Patrick (do not use Linear for Concourse C).
- `./init.sh` passed on clean checkout (lint, typecheck, unit, structure).

## 2026-12-09 — agent (implementation)
### Delivered under `packages/db/**`
- `supabase/config.toml` (project_id `concourse-c`, seed `./seed.sql`; analytics/realtime/storage disabled for lighter local).
- Scripts: `pnpm --filter @concourse/db start|stop|status|reset|gen:types|test:rls` (`scripts/*.mjs`). Docker-missing paths print a clear skip and exit 0.
- Expanded `supabase/seed.sql`: 3 origins (STL/MCI/ORD), 5 destinations + neighborhoods, one published STL manifest + one draft for RLS.
- Committed `types.gen.ts` (+ `src/index.ts` export). Authored from init migration because live `supabase gen types` could not run here; regenerate with `gen:types` after a healthy start/reset.
- Static RLS sensors retained/extended (`test/rls.test.ts`).
- Live RLS suite (`test/rls.integration.test.ts`): anon/ops isolation, user A vs B trips, tower_admin aal1 vs aal2 drafts. Opt-in via `RUN_RLS_INTEGRATION=1`; otherwise skips with a clear stderr message (also covers Docker/CLI missing).

### Nested Docker failure mode (live stack)
- Installed Docker + Supabase CLI v2.67.1 in the agent VM; `dockerd` started manually (no systemd).
- `supabase start` / `db reset` repeatedly failed during **internal** “Initialising schema…” (`DBConnection.ConnectionError` / `error running container: exit 1`) in nested Docker. Stopped retrying CLI versions per coordinator guidance.
- Therefore live `reset` + live RLS were **not** green in this environment. Skip-path verified instead.

### Verification evidence
```
pnpm --filter @concourse/db test
  ✓ test/rls.test.ts (40 tests)
  ↓ test/rls.integration.test.ts (5 skipped)
  stderr: Skipping RLS integration suite: set RUN_RLS_INTEGRATION=1 after `pnpm --filter @concourse/db reset` to run live checks.
pnpm --filter @concourse/db typecheck  → pass
pnpm --filter @concourse/db lint       → pass
```
- `./init.sh` (full repo) re-run before PR — see below.

### CI handoff (007 owns `.github/**`)
- Do **not** edit `.github` from this spec.
- Existing `pnpm verify` already runs `@concourse/db` unit/static tests (integration skipped unless opted in).
- Suggested for 007: optional CI job that starts Docker + `pnpm --filter @concourse/db reset` then `pnpm --filter @concourse/db test:rls`, with `if: …` / clear skip when Docker unavailable.

### Init migration
- `20261209000000_init.sql` not edited. No new migration required for this foundation.

### Next
- Patrick / healthy Docker host: `pnpm --filter @concourse/db reset && pnpm --filter @concourse/db gen:types && RUN_RLS_INTEGRATION=1 pnpm --filter @concourse/db test`.
- 007: wire dedicated live-RLS job if desired.

### ./init.sh (pre-PR)
```
@concourse/db:test:  ✓ test/rls.test.ts (40 tests) 6ms
@concourse/db:test: Skipping RLS integration suite: set RUN_RLS_INTEGRATION=1 after `pnpm --filter @concourse/db reset` to run live checks.
@concourse/db:test:  ↓ test/rls.integration.test.ts (5 tests | 5 skipped)
@concourse/db:test: 
@concourse/db:test:  Test Files  1 passed | 1 skipped (2)
@concourse/db:test:       Tests  40 passed | 5 skipped (45)
@concourse/db:test:    Start at  21:42:54
@concourse/db:test:    Duration  341ms (transform 57ms, setup 0ms, collect 220ms, tests 6ms, environment 0ms, prepare 94ms)
@concourse/db:test: 

 Tasks:    8 successful, 8 total
Cached:    7 cached, 8 total
  Time:    838ms 


> concourse-c@ test:structure /agent/repos/cc-002
> node tools/structure/check.mjs

Structure check: all invariants hold.
All checks passed!
9 files already formatted
Success: no issues found in 8 source files
....                                                                     [100%]
4 passed in 0.10s
✓ verified. Start everything with: pnpm dev   (api :8080, web :3000, tower :3001)
```
