# 005 · Tower foundation: admin sign-in with MFA, protected shell

## Status
in_progress (agent, 2026-12-09)

## Linear
PRO-1074

## Lane
tower

## Wave
1

## Depends on
none

## Owns paths
- apps/tower/**

## Design
09 TowerRotation, 10 TowerReview (shell only)

## Why
Tower publishes what travelers see, so it must be locked down before any admin screen exists.

## Scope
In:
- Supabase Auth email sign-in + TOTP MFA enrolment/challenge; refuse to render any page without aal2 and role tower_admin.
- Sidebar shell as designed with ThemeToggle; admin API client that attaches the access token.
- Firebase Hosting config (site `tower`), `noindex`.

Out:
- Feature pages (010, 013, 021, 025, 027).

## Acceptance criteria
- [ ] Without MFA a signed-in admin sees only the MFA enrolment screen.
- [ ] A non-admin account sees 'Not authorised' and no data.
- [ ] e2e covers both cases with a stubbed auth client.

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
- Creating admin accounts or changing roles in the hosted project.
