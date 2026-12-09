# 014 · Destination quality gate

## Status
not_started

## Linear
TBD

## Lane
api

## Wave
2

## Depends on
010, 012

## Owns paths
- apps/api/src/domains/quality/**

## Design
Tower destination page checklist

## Why
Only destinations with enough verified content enter rotation (operating strategy §01, initial quality gate).

## Scope
In:
- Rules: ≥2 neighborhoods (one recommended), arrival guidance, ≥3 dining and ≥3 sightseeing ideas, ≥1 verified activity option or free alternative; carNeed set.
- `destinations.ready` recomputed after each approval; Tower shows the checklist.

Out:
- none

## Acceptance criteria
- [ ] A destination missing arrival guidance is not ready and the checklist says why.
- [ ] Unit tests per rule.

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
