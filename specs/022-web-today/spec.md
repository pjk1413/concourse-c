# 022 · Web: departure form and today's three

## Status
not_started

## Linear
TBD

## Lane
web

## Wave
3

## Depends on
004, 015

## Owns paths
- apps/web/src/app/page.tsx
- apps/web/src/features/today/**

## Design
01 Main, 02 Today, 08 DesktopToday

## Why
The core experience: pick an airport, see exactly three trips (business plan §2).

## Scope
In:
- First visit: departure form (01). Returning: today's board (02/08) with summary bar and Change.
- Three TripCards from /v1/manifests, PriceTag per card from 024 (or 'Check prices' until 024 ships).
- Why-these-three and commission notices; 'Tomorrow' teaser; save star (local for guests; prompts sign-in after 030).

Out:
- Email digest signup backend (061).

## Acceptance criteria
- [ ] Always exactly three cards or an explicit fallback notice.
- [ ] Matches designs in light and dark at 390px and 1280px (Playwright screenshots attached to PR).

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.
- e2e: departure → today → trip detail link.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
