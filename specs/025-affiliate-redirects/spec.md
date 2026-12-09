# 025 · Affiliate redirects and partner links

## Status
not_started

## Linear
TBD

## Lane
api+tower

## Wave
3

## Depends on
003

## Owns paths
- apps/api/src/domains/links/**
- apps/tower/src/app/links/**

## Design
04 Handoff, Tower Partner links

## Why
Every outbound click is logged without personal data and only goes to approved hosts (technical architecture §7).

## Scope
In:
- GET /out/:linkId: resolve ops.partner_links, check status and allowed_host over HTTPS, fill dates/party from query params with an allow-list, append permitted subID, log ClickEvent, 302.
- Tower: list/edit/test links.

Out:
- none

## Acceptance criteria
- [ ] Unknown, disabled or off-host link → 404 page, nothing logged as a click.
- [ ] No email or user id ever in the redirect URL (test).

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
