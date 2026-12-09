# 013 · Tower review queue

## Status
not_started

## Linear
TBD

## Lane
tower

## Wave
2

## Depends on
005, 012

## Owns paths
- apps/tower/src/app/review/**

## Design
10 TowerReview

## Why
A person approves every material edit before travelers see it.

## Scope
In:
- Queue grouped by kind with filters (All, Content, Rotation, Links), ReviewRow with source, confidence and before/after.
- Approve / Reject call the 012 endpoints; optimistic update with rollback on error.

Out:
- Bulk approve (later).

## Acceptance criteria
- [ ] Matches the design in light and dark.
- [ ] Rejected items never reach public tables (API test from 012 + e2e).

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
