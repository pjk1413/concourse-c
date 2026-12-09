# 002 · Database foundation: local Supabase, typed access, RLS tests

## Status
in_progress (agent, 2026-12-09)

## Linear
PRO-1072

## Lane
db

## Wave
1

## Depends on
none

## Owns paths
- packages/db/**

## Design
none

## Why
Migrations exist; this makes them runnable locally, proves RLS with a real Postgres and gives the API generated types.

## Scope
In:
- `supabase/config.toml` for local dev; `pnpm --filter @concourse/db start|reset` wrappers.
- RLS integration tests against local Supabase (anon cannot read ops.*; user A cannot read user B's trips; tower_admin without aal2 cannot read drafts).
- Generated DB types (`supabase gen types`) committed to `packages/db/types.gen.ts`.
- Seed: 3 origins, 5 destinations with neighborhoods, one published manifest.

Out:
- Creating the hosted Supabase project (human, see Escalate).

## Acceptance criteria
- [ ] `pnpm --filter @concourse/db reset` builds a fresh local DB with seed data.
- [ ] RLS integration suite passes and is wired into CI (job skipped with a clear message when Docker is unavailable).
- [ ] New migrations only; the init migration is not edited.

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.
- Integration test output pasted in progress.md.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
- Creating or configuring the hosted Supabase project (Patrick).
