# 003 · API foundation: Supabase repos, auth, errors, deploy

## Status
in_progress (agent, 2026-12-09)

## Linear
TBD

## Lane
api

## Wave
1

## Depends on
001, 002

## Owns paths
- apps/api/src/platform/**
- apps/api/src/app.ts
- apps/api/src/server.ts
- apps/api/src/domains/origins/**
- apps/api/Dockerfile
- apps/api/test/**

## Design
none

## Why
Every later API spec plugs into these pieces: storage, three kinds of auth, one error format, request logs.

## Scope
In:
- Supabase-backed OriginsRepo selected by DATA_SOURCE.
- Auth middleware in `platform/auth.ts`: `traveler` (Supabase JWT), `towerAdmin` (role tower_admin and aal2), `machine` (worker token, constant-time compare). Each returns 401/403 with ApiError.
- Uniform ApiError responses; request id + structured access log; per-IP rate limit on /out and /v1.
- Cloud Run notes in `docs/design-docs/deployment.md` (min instances 0, max instances cap, secrets from Secret Manager).

Out:
- Any domain beyond origins.

## Acceptance criteria
- [ ] GET /v1/origins works against local Supabase seed.
- [ ] Tests prove each auth guard rejects a missing, expired and wrong-role token.
- [ ] No route returns a stack trace; all errors match ApiError.

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.
- Container builds: `docker build -f apps/api/Dockerfile .` (skip with note if Docker unavailable).

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
- Deploying to Cloud Run (human approves first deploy).
