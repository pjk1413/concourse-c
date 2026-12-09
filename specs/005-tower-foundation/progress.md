# 005 progress

Append-only log: date, agent, what was done, commands run and results, next step.

## 2026-12-09 · agent · Tower foundation

Claimed PRO-1074 on `spec/005-tower-foundation` (worktree `../cc-005`). Implemented under `apps/tower/**` only:

- Auth gate: email sign-in, TOTP MFA enrolment/challenge, require `aal2` + `tower_admin`; non-admin → "Not authorised" with no shell/data.
- Stub auth client (`NEXT_PUBLIC_TOWER_AUTH_MODE=stub`) for local/e2e; live path via `@supabase/supabase-js` (no hosted accounts/roles created).
- Sidebar shell (design 09/10) with ThemeToggle, light default, `adminFetch` bearer helper.
- `noindex` via metadata + `public/robots.txt`. Root `firebase.json` left to spec 007.

### Commands

- `./init.sh` — pass (lint, typecheck, unit, structure; worker ruff/mypy/pytest).
- `pnpm --filter @concourse/tower test` — 5/5 gate unit tests.
- `pnpm --filter @concourse/tower build:e2e` — static export OK.
- `CHROME_PATH=/usr/bin/google-chrome-stable pnpm --filter @concourse/tower e2e` — 3/3 (admin-no-mfa enrolment only; non-admin Not authorised; aal2 shell + ThemeToggle).

### Next

Reviewer merges PR. Spec 007 wires Firebase Hosting site `tower`. Feature screens stay out (010/013/021/…).

## 2026-12-09 · agent · CI fix: stub default without Supabase env

`@concourse/tower#build` failed in CI: live auth threw on missing `NEXT_PUBLIC_SUPABASE_URL` during static prerender.

Fix: `useLiveAuth()` — stub unless URL + anon key are set and mode is not `stub`. Live path unchanged when secrets present.

### Commands
- `env -u NEXT_PUBLIC_SUPABASE_* -u NEXT_PUBLIC_TOWER_AUTH_MODE pnpm --filter @concourse/tower build` — pass
- `pnpm --filter @concourse/tower test` — 9/9
- stub e2e — 3/3
- `./init.sh` — pass

## 2026-12-09 · agent · Linear unused for Concourse C

Per Patrick: do not use Linear for this repo. Spec `## Linear` reset to `TBD`. No further Linear updates.
