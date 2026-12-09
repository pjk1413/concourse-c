# 004 · Web foundation: routes, layout, departure prefs, a11y

## Status
in_progress (agent, 2026-12-09)

## Linear
PRO-1073

## Lane
web

## Wave
1

## Depends on
none

## Owns paths
- apps/web/**

## Design
01 Main, 08 DesktopToday (layout only)

## Why
Gives the traveler site its skeleton so feature specs only add screens.

## Scope
In:
- Routes (static export): `/`, `/trip/[slug]/` (pre-rendered per destination slug list from API at build), `/trips/`, `/signin/`.
- Responsive layout per design (single column < 720px, 3 columns ≥ 1024px).
- Departure prefs (origin, dates, party) in localStorage with validation; defaults: next Fri–Sun, 2 adults.
- Shared loading, empty and error states using Notice.
- axe-core accessibility check in e2e for every route; Firebase Hosting config `firebase.json` (site `web`).

Out:
- Real data for Today or trip detail (specs 022, 023).

## Acceptance criteria
- [ ] Every route renders in light and dark with no axe violations.
- [ ] Theme: first visit light; toggle persists (existing e2e keeps passing).
- [ ] Departure form keeps its values across reloads.

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.
- `pnpm --filter @concourse/web build && CHROME_PATH=… pnpm test:e2e` passes.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
