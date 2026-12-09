# 020 · Daily selection: three per origin per local day

## Status
not_started

## Linear
TBD

## Lane
worker

## Wave
3

## Depends on
011, 012, 014

## Owns paths
- apps/worker/src/concourse_worker/jobs/select.py
- apps/worker/src/concourse_worker/selection/**

## Design
none

## Why
Publish three distinct destinations per origin with a versioned manifest before each origin's local day starts (operating strategy §02).

## Scope
In:
- Eligible routes: ready destinations, not same city, practical flight time.
- Score: affordability 40, duration/schedule 25, seasonality 15, content readiness 10, rotation diversity 10 (weights in config).
- Diversity: three different cities and appeals; avoid yesterday's identical trio; per-route cooldown (config, default 14 days).
- Assemble DailyManifest drafts; send via PublishBundle before local midnight minus 1h.

Out:
- Live pricing calls (background live searches are not permitted).

## Acceptance criteria
- [ ] Deterministic given the same inputs and seed (test).
- [ ] Fewer than 3 eligible → draft with the gap flagged, never padding with ineligible ones.

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
