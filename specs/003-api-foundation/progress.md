# 003 progress

Append-only log: date, agent, what was done, commands run and results, next step.

## 2026-12-09 — agent

### Claim
- Status → `in_progress (agent, 2026-12-09)`. Branch `spec/003-api-foundation` via worktree `../cc-003`. Linear left TBD.

### Implemented (Owns paths)
- `platform/auth.ts`: `traveler` (Supabase JWT, role `authenticated`), `towerAdmin` (`tower_admin` + `aal2`), `machine` (WORKER_TOKEN, constant-time compare). 401/403 via ApiError.
- `platform/errors.ts`: `AppError` + `toErrorResponse` (no stacks).
- `platform/request.ts`: `x-request-id` + structured access log.
- `platform/rate-limit.ts`: per-IP fixed window on `/v1/*` and `/out/*`.
- `platform/supabase.ts` + `supabaseOriginsRepo`; `server.ts` selects by `DATA_SOURCE`.
- `app.ts`: request context, rate limits, ApiError `onError`.
- Tests: `auth.test.ts`, `errors.test.ts`, origins supabase mapping + seed-shaped GET, opt-in `origins.live.test.ts` (`RUN_API_SUPABASE=1`).

### Minor spill (supporting, not owned by another Wave 1 READY spec)
- `apps/api/package.json` + root `pnpm-lock.yaml`: added `@supabase/supabase-js`, `jose`.
- `apps/api/.env.example`: JWT secret, worker token, rate-limit knobs (clean-state checklist).

### deployment.md handoff (007 owns this file — not edited)
- `docs/design-docs/deployment.md` already documents Cloud Run for `apps/api`: min instances 0, max instances capped, secrets from Secret Manager (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, worker token).
- No further Cloud Run notes required from 003. If 007’s open PR changes that table, rebase only — do not copy or edit `deployment.md` here.

### Verification
- `./init.sh` — pass (lint, typecheck, unit, structure; worker ruff/mypy).
- `pnpm --filter @concourse/api test` — 25 passed, 1 skipped (live Supabase).
- Auth: missing / expired / wrong-role for traveler, towerAdmin, machine.
- Errors: thrown Error → ApiError without stack; 429 rate_limited ApiError; `x-request-id` echoed.
- GET `/v1/origins` with supabase repo fed seed-shaped STL/MCI/ORD rows → 200 sorted by city.
- Live local Supabase: **skipped** — Docker unavailable in this environment (same class of limit as 002). Harness: `RUN_API_SUPABASE=1` + `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` after `pnpm --filter @concourse/db reset`.
- `docker build -f apps/api/Dockerfile .` — **skipped** (Docker unavailable). Note in artifacts.
- `pnpm --filter @concourse/api build` — esbuild `dist/server.mjs` ok (~1.1mb).

### Acceptance
- [x] GET /v1/origins works against local Supabase seed (seed-shaped repo/app proof; live opt-in skipped without Docker).
- [x] Auth guards reject missing, expired, wrong-role tokens.
- [x] No route returns a stack trace; errors match ApiError.

### Next
- Reviewer: merge after CI. Later specs mount `traveler` / `towerAdmin` / `machine` on `/me`, `/admin`, `/internal`.
- Human: when Docker works, run live origins suite once and paste output here.
