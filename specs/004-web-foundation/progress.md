# 004 progress

Append-only log: date, agent, what was done, commands run and results, next step.

## 2026-12-09 — agent

### Done
- Claimed spec; branch `spec/004-web-foundation` (worktree `../cc-004`).
- Patrick: do not use Linear for Concourse C — `## Linear` left as `TBD`; ignore PRO-1073; no further Linear updates.
- Routes (static export): `/`, `/trip/[slug]/` (SSG from destination slug list; API fetch with fallback slugs), `/trips/`, `/signin/`.
- Responsive layout: Main (01) mobile board + form; DesktopToday (08) layout shell ≥1024px (hero + board + 3-col placeholders). Single column <720px.
- Departure prefs in `localStorage` (`cc-departure`): origin, leave, return, party; defaults next Fri–Sun, 2 adults; zod validation.
- Shared Notice-based loading / empty / error helpers.
- axe-core e2e on every route in light and dark; theme + prefs e2e.
- **Not edited:** `firebase.json` (owned by 007). Needs for hosting site `web`:
  - `public`: `apps/web/out`
  - trailing-slash / cleanUrls compatible with Next `trailingSlash: true`
  - ignore standard firebase noise

### Commands
- `./init.sh` — pass (lint, typecheck, unit, structure; worker ruff/mypy/pytest).
- `pnpm --filter @concourse/web build` — pass; routes `/`, `/trips/`, `/signin/`, `/trip/{savannah-ga,denver-co,new-orleans-la}/`.
- `CHROME_PATH=/usr/bin/google-chrome-stable pnpm test:e2e` — **11 passed** (theme, origins, prefs persistence, 8 axe light/dark).

### Next
- Reviewer: merge after Wave 1 peers land as needed.
- 007: add Firebase Hosting config for site `web` → `apps/web/out`.
- 022 / 023: fill Today cards and trip guide content into these shells.
