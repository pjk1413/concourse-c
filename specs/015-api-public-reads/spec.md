# 015 · Public read API: manifests and trip guides

## Status
not_started

## Linear
TBD

## Lane
api

## Wave
2

## Depends on
003

## Owns paths
- apps/api/src/domains/discovery/**

## Design
02 Today, 03 TripDetail (data)

## Why
The web needs today's three and a destination guide, cache-friendly and without login.

## Scope
In:
- GET /v1/manifests/:origin/today (origin-local date) and /v1/manifests/:origin/:date.
- GET /v1/guides/:destinationSlug → TripGuide (neighborhoods, why, getting around, things to do).
- Fallback: no manifest for today → last published one with `stale: true`; never invent trips.

Out:
- Prices (024).

## Acceptance criteria
- [ ] Local date computed from the origin's time zone (tests around midnight and DST).
- [ ] Responses validate against contracts; cache headers set (s-maxage 300).

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
