# 027 · Ops: heartbeat, missed-run alerts, Tower jobs page

## Status
not_started

## Linear
TBD

## Lane
api+tower

## Wave
3

## Depends on
012, 005

## Owns paths
- apps/api/src/domains/ops/**
- apps/tower/src/app/jobs/**

## Design
Tower: Jobs and worker

## Why
The cloud must notice when the home server stops (operating strategy §05).

## Scope
In:
- Scheduled check (Cloud Scheduler → /internal/checks): no heartbeat for 26h or any origin without a manifest 1h before its day → email admin via Resend.
- Tower Jobs page: last runs, durations, errors, cost so far today.

Out:
- none

## Acceptance criteria
- [ ] Alert fires once per incident (dedupe) and resolves when healthy (tests).

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
- Configuring Resend or Cloud Scheduler in production.
