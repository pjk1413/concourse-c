# 000 · Gate 0: partner approvals, data rights, counsel

## Status
blocked (human: Patrick)

## Linear
TBD

## Lane
human

## Wave
0

## Depends on
none

## Owns paths
- docs/decisions/

## Design
none

## Why
No live or estimated price may be shown publicly, and no partner link launched, until partners have approved us and counsel has reviewed the referral-only model (operating strategy §06 stage 0; business plan 'Decisions still required').

## Scope
In:
- Apply to Travelpayouts, Expedia Creator, Viator; record approval, permitted link methods, SubID rules, reporting and caching rights.
- Fill the data-rights matrix `docs/decisions/provider-capabilities.md` (one row per provider capability flag).
- Counsel review: seller-of-travel classification for referral-only, airfare/lodging advertising, disclosures, privacy.
- Pick the first 2–3 pilot origins and up to 30 destinations.

Out:
- Engineering work. Agents may draft documents for the human but may not mark this done.

## Acceptance criteria
- [ ] Every provider row in the matrix has an approved-by name and date, or is explicitly 'denied'.
- [ ] Counsel memo summary in `docs/decisions/legal-review.md`.
- [ ] `ops.provider_capabilities` seed values match the matrix (applied by spec 024).

## Verification
- Human sign-off recorded in `docs/decisions/`.

## Escalate
- Everything: this spec is human-owned.
