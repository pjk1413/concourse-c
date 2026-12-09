# 010 · Destination registry: admin API + Tower screens

## Status
not_started

## Linear
TBD

## Lane
api+tower

## Wave
2

## Depends on
003, 005

## Owns paths
- apps/api/src/domains/registry/**
- apps/tower/src/app/destinations/**
- apps/tower/src/app/origins/**
- packages/db/supabase/migrations/*_registry*.sql

## Design
Tower nav: Destinations, Origins

## Why
Adding a destination creates a research backlog, not a deployment (operating strategy §01).

## Scope
In:
- /admin CRUD for origins, destinations, neighborhoods, places; CSV import for origins.
- Tower list + edit screens; destination page shows readiness checklist (filled by 014).

Out:
- Research automation.

## Acceptance criteria
- [ ] Creating a destination makes it appear in the worker's research backlog endpoint (`GET /internal/backlog`).
- [ ] Disabled origins disappear from GET /v1/origins.

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
