# 031 · My Trips: saved ideas, trips, itinerary

## Status
not_started

## Linear
TBD

## Lane
web+api

## Wave
4

## Depends on
030, 025

## Owns paths
- apps/web/src/app/trips/**
- apps/web/src/features/trips/**
- apps/api/src/domains/trips/**

## Design
06 MyTrips, 07 TripPlan

## Why
Turn discovery into a reusable trip organizer.

## Scope
In:
- CRUD for trips and trip items; statuses saved → clicked → booked (traveler says) → partner_confirmed → canceled.
- 'Did you book?' prompt after an outbound click on that item; never infer booked from a click.

Out:
- Partner event matching (050).

## Acceptance criteria
- [ ] User A cannot read or change user B's trips (API test with two JWTs).
- [ ] Matches designs.

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
