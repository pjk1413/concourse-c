# 030 · Traveler accounts: Google and email code

## Status
not_started

## Linear
TBD

## Lane
web+api

## Wave
4

## Depends on
003, 004

## Owns paths
- apps/web/src/app/signin/**
- apps/web/src/features/auth/**
- apps/api/src/domains/me/**

## Design
05 SignIn

## Why
Registration is optional and offered at the moment of saving (operating strategy §03).

## Scope
In:
- Supabase Auth: Google OAuth and email one-time code (Resend SMTP). No passwords, SMS, Apple or passkeys at launch.
- Guest saved items in localStorage migrate to the account after sign-in; profile theme sync.

Out:
- Marketing email (separate opt-in).

## Acceptance criteria
- [ ] Sign-in never required to browse, check prices or follow links (e2e).
- [ ] Codes and tokens never logged (test on log output).

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
- OAuth client and SMTP setup in production (Patrick).
