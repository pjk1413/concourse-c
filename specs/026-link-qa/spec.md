# 026 · Daily partner link QA

## Status
not_started

## Linear
TBD

## Lane
worker

## Wave
3

## Depends on
006, 025

## Owns paths
- apps/worker/src/concourse_worker/jobs/link_qa.py

## Design
Tower rotation stats

## Why
Broken links are disabled before travelers hit them.

## Scope
In:
- Fetch each active link (HEAD/GET, no cookies), check landing host and that dates survive; report to /internal/links/report → status broken.

Out:
- none

## Acceptance criteria
- [ ] A link redirecting to a dateless search is reported broken (fixture test).

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
