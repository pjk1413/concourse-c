# 023 · Web: trip detail and partner handoff

## Status
not_started

## Linear
TBD

## Lane
web

## Wave
3

## Depends on
004, 015, 025

## Owns paths
- apps/web/src/app/trip/**
- apps/web/src/features/trip/**

## Design
03 TripDetail, 04 Handoff

## Why
Make the recommendation credible and the handoff honest: partner named, what carries over, commission disclosed.

## Scope
In:
- Sections as designed: route flaps, price breakdown, why now, where to stay, book it (hotel first), getting around, while you're there.
- Handoff sheet before leaving; PartnerLink → /out/:linkId; disclosure Notice on the same screen.

Out:
- none

## Acceptance criteria
- [ ] No partner host appears in the built JS (structure check).
- [ ] Disclosure visible above the first partner link at 390px.

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
