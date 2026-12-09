# 007 · Platform: CI hardening and deploy pipelines (no prod deploys)

## Status
in_progress (agent, 2026-12-09)

## Linear
PRO-1075

## Lane
platform

## Wave
1

## Depends on
none

## Owns paths
- .github/**
- firebase.json
- .firebaserc
- docs/design-docs/deployment.md

## Design
none

## Why
Agents merge often; CI is the safety net and deploys must be one reviewed click.

## Scope
In:
- CI: cache pnpm + uv, run e2e with Playwright browsers, upload Playwright report.
- Deploy workflows (manual `workflow_dispatch`, environment `production` with required reviewer): Firebase Hosting (web, tower), Cloud Run (api) via Workload Identity Federation.
- Branch protection guidance in docs.

Out:
- Running a production deploy.

## Acceptance criteria
- [ ] CI green on main and required for merge.
- [ ] Deploy workflows exist and refuse to run without approval.

## Verification
- `./init.sh` passes (lint, typecheck, unit, structure).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
- Creating GCP/Firebase projects, service accounts or secrets (Patrick).
