# 006 · Worker foundation: API client, guards, fetch, backups

## Status
in_progress (agent, 2026-12-09)

## Linear
TBD

## Lane
worker

## Wave
1

## Depends on
001

## Owns paths
- apps/worker/**

## Design
none

## Why
Every worker job needs the same safe plumbing: talk to the API with its machine token, stay within cost caps, fetch politely, survive power loss.

## Scope
In:
- `api_client.py`: POST bundles to /internal/publish with token, retries with backoff, idempotency key = run id.
- `guards.py`: daily cost cap, bounded concurrency, per-host rate limits.
- `fetch.py`: allow-listed source hosts from config, robots.txt respected, archive raw responses compressed under data_dir with retention.
- Heartbeat push after each job; `install.sh` for the Ubuntu box (user, dirs, venv, systemd units); restic backup unit + restore test script.

Out:
- Research logic (011), selection (020).

## Acceptance criteria
- [ ] A job interrupted mid-way resumes from its checkpoint (test).
- [ ] Fetch refuses a host not on the allow-list with a clear error.
- [ ] Cost cap exceeded → job stops, records failure, exits non-zero.

## Verification
- `cd apps/worker && uv run pytest && uv run ruff check src tests && uv run mypy`
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
- Anything run on the real Ubuntu server (Patrick runs install.sh).
