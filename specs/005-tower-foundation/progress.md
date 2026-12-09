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
