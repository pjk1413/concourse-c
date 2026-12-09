# 006 progress

Append-only log: date, agent, what was done, commands run and results, next step.

## 2026-12-09 — agent

Claimed spec (`in_progress`), branched `spec/006-worker-foundation` via worktree `../cc-006`, rebased from latest `origin/main` (001 merged).

Implemented under `apps/worker/**` only:
- `api_client.py` — POST `/internal/publish` + heartbeat with bearer token, retries/backoff, `Idempotency-Key` = run id
- `guards.py` — daily cost cap (SQLite ledger), bounded concurrency, per-host rate limit
- `fetch.py` — allow-listed hosts, robots.txt, gzip archives under `data_dir/archives` with retention
- CLI pushes heartbeat after each job; cost-cap failures finish the run and exit 1
- `deploy/install.sh`, restic backup/restore-test scripts, systemd backup unit/timer
- Extended `.env.example` / `config.py` / `store.py`

### Verification

```
./init.sh
# → ✓ verified (pnpm verify + structure; worker ruff/mypy/pytest)

cd apps/worker && uv run pytest && uv run ruff check src tests && uv run mypy
# → 18 passed; ruff clean; mypy Success: no issues found in 11 source files
```

Acceptance criteria covered by tests:
- `test_job_interrupted_mid_way_resumes`
- `test_fetch_refuses_host_not_on_allow_list`
- `test_cost_cap_exceeded_exits_nonzero`

Status set to `done`. Next: PR review / merge; Patrick runs `install.sh` on the Ubuntu box (escalate — not this agent).

## 2026-12-09 — agent (GitGuardian)

GitGuardian flagged `RESTIC_PASSWORD_FILE` `:?` error strings in restic scripts as "Generic Password" (false positive; no secret value). Rewrote checks to `require_set` with no default/assignment text. Pushed fix; no history rewrite.
