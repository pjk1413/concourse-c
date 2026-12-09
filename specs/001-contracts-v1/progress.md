# 001 progress

Append-only log: date, agent, what was done, commands run and results, next step.

## 2026-12-09 (agent)

Claimed spec (`in_progress`), branch `spec/001-contracts-v1`, Linear PRO-1071.

Implemented additive contracts under `packages/contracts`:
- `Place`, `SourceRecord`, `ContentRevision`, `PublishBundle`, `TripGuide`
- `PriceRequest`, `ProviderCapability` (pricing)
- `TravelerTrip`, `TripItem` (status exactly saved|clicked|booked|partner_confirmed|canceled), `Reservation` (opaque `confirmationRefEnc` only; no plaintext ref field)
- `ApiError` `{ error, message, fix? }`
- Regenerated JSON Schema export (18 schemas) and unit tests for every `refine()` (DailyManifest slots/destinations, EstimatePrice low≤high, PriceRequest return after depart, TravelerTrip end after start, PublishBundle runId consistency + DailyManifest reuse).

### Verification

```
./init.sh
→ install + verify passed (lint, typecheck, unit, structure). Structure check: all invariants hold.
→ @concourse/contracts test: 23 passed.

pnpm --filter @concourse/contracts test
→ 23 passed (covers each refine()).

pnpm --filter @concourse/contracts build
→ exported 18 schemas to schemas/
```

Status set to `done`. Next: open PR `001: Contracts v1: every shape the lanes share` linking this spec and PRO-1071.
