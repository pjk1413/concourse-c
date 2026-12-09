# 024 · Pricing: capability flags, adapters, quotes

## Status
not_started

## Linear
TBD

## Lane
api

## Wave
3

## Depends on
003, 015

## Owns paths
- apps/api/src/domains/pricing/**
- packages/db/supabase/migrations/*_pricing*.sql

## Design
PriceTag states

## Why
Prices must be evidence-based, dated and licensed; no unsupported guarantees (operating strategy §02 pricing contract).

## Scope
In:
- ProviderAdapter interface + FakeProvider (tests/dev) + TravelpayoutsAdapter behind capability flags (default deny).
- GET /v1/prices?origin&destination&depart&return&party → PriceQuote; live only within TTL; estimate only from permitted observations with ≥2 sources; else unavailable.
- Mandatory taxes and fees included in totals; optional extras excluded and named.

Out:
- Showing real provider prices publicly before Gate 0 (spec 000).

## Acceptance criteria
- [ ] With all flags false every quote is 'unavailable' (test).
- [ ] Expired live → unavailable via effectivePrice (test).

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
- Turning any capability flag on in production.
