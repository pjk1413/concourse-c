# 033 · Account export, deletion, encrypted references

## Status
not_started

## Linear
TBD

## Lane
api

## Wave
4

## Depends on
031

## Owns paths
- apps/api/src/domains/me/privacy/**

## Design
none

## Why
Travelers own their data; reservation references are sensitive.

## Scope
In:
- Export all of a user's rows as JSON; delete account (cascades); encrypt confirmation refs (envelope key from Secret Manager).

Out:
- none

## Acceptance criteria
- [ ] After deletion no row references the user (test).
- [ ] Ciphertext only in reservations.confirmation_ref_enc.

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
- Key management choices.
