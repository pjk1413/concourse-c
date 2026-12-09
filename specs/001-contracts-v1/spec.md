# 001 · Contracts v1: every shape the lanes share

## Status
in_progress (agent, 2026-12-09)

## Linear
PRO-1071

## Lane
contracts

## Wave
1

## Depends on
none

## Owns paths
- packages/contracts/src/**
- packages/contracts/test/**
- packages/contracts/schemas/**

## Design
none

## Why
Every lane builds against these schemas, so they come first and change by addition only. The worker validates against the exported JSON Schema.

## Scope
In:
- Add: Place, ContentRevision, SourceRecord, PublishBundle (revisions + manifests + run id), TripGuide (destination detail response), PriceRequest (origin, destination, dates, party), TravelerTrip, TripItem (status enum from the account model), Reservation (no plaintext refs), ProviderCapability.
- API envelope types: `ApiError` { error: code, message, fix? } used by every route.
- Export all to JSON Schema; unit tests for every refine() rule.

Out:
- Runtime code in apps.

## Acceptance criteria
- [ ] All listed schemas exported from `@concourse/contracts` with JSDoc on every field.
- [ ] `TripItem.status` is exactly saved | clicked | booked | partner_confirmed | canceled.
- [ ] `PublishBundle` rejects a manifest whose slots or destinations repeat (reuses DailyManifest).
- [ ] JSON Schemas regenerated and committed; structure check passes.

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.
- `pnpm --filter @concourse/contracts test` covers each refine().

## Escalate
- Renaming or removing an existing field (additive changes only without approval).
