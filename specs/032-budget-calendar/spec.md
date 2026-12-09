# 032 · Budget and calendar export

## Status
not_started

## Linear
TBD

## Lane
web+api

## Wave
4

## Depends on
031

## Owns paths
- apps/web/src/features/trips/budget/**
- apps/api/src/domains/trips/ics.ts

## Design
07 TripPlan budget

## Why
Planned vs recorded spending and a calendar file.

## Scope
In:
- Planned (from items) vs recorded (reservations, expenses); .ics export per trip.

Out:
- none

## Acceptance criteria
- [ ] ICS validates (parser test) and uses origin/destination time zones correctly.

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
