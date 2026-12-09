# 021 · Tower daily rotation board

## Status
not_started

## Linear
TBD

## Lane
tower

## Wave
3

## Depends on
005, 012, 020

## Owns paths
- apps/tower/src/app/page.tsx
- apps/tower/src/app/rotation/**

## Design
09 TowerRotation

## Why
One screen to see and publish tomorrow's boards for every origin.

## Scope
In:
- Origins × slots table, worker/price/link stats, warnings, publish-all-ready, per-slot replace (creates version n+1 → review).

Out:
- none

## Acceptance criteria
- [ ] Matches design; publish-all only publishes origins with three valid slots.

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
