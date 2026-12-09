# 012 · Publication endpoint: worker → API, atomic and idempotent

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
- apps/api/src/domains/publication/**

## Design
none

## Why
The single door through which research reaches the cloud. Cloud validation controls publication (operating strategy §05).

## Scope
In:
- POST /internal/publish (machine auth): PublishBundle → content_revisions (pending) and daily_manifests (draft).
- Idempotent by run id; re-sending a bundle changes nothing.
- POST /admin/revisions/:id/approve|reject and /admin/manifests/:origin/:date/approve: approval writes public tables in one transaction.
- Heartbeat endpoint POST /internal/heartbeat.

Out:
- Tower UI (013, 021).

## Acceptance criteria
- [ ] Invalid bundle → 422 with every contract error listed.
- [ ] Approve is atomic: a failure mid-way leaves public tables unchanged (test).
- [ ] A published manifest is never mutated; a change creates version n+1 in draft.

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
