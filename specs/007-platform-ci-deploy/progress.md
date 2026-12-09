# 007 progress

Append-only log: date, agent, what was done, commands run and results, next step.

## 2026-12-09 — agent

Claimed spec (`in_progress`), branch `spec/007-platform-ci-deploy`, worktree `../cc-007`, Linear PRO-1075.

### Implemented (owns paths only)

- `.github/workflows/ci.yml` — pnpm cache via `setup-node`, Playwright browser cache, e2e, report artifact upload (`if: !cancelled()`); worker job uses `astral-sh/setup-uv` with `enable-cache` on `apps/worker/uv.lock`.
- `.github/workflows/deploy-hosting.yml` — `workflow_dispatch`, `environment: production`, Firebase Hosting for `web`/`tower` via WIF.
- `.github/workflows/deploy-api.yml` — `workflow_dispatch`, `environment: production`, Cloud Run image build/push/deploy via WIF.
- `firebase.json` — multi-site hosting (`web` → `apps/web/out`, `tower` → `apps/tower/out`, tower `noindex`).
- `.firebaserc` — placeholder project `concourse-c-prod` + hosting targets (Patrick creates real GCP/Firebase).
- `docs/design-docs/deployment.md` — branch protection, production environment approval, WIF/vars checklist, human-only deploy steps.

### Escalate (not done here — Patrick)

- Create GCP/Firebase projects, Hosting sites, Artifact Registry, WIF pool/provider, deploy SA, Secret Manager bindings.
- GitHub Environment `production` with required reviewer + branch restriction to `main`.
- Branch protection on `main` requiring `node` + `worker` checks.
- Populate production environment variables listed in `deployment.md`.

No production deploy run. No secrets created.

### Verification

```
./init.sh
```

Result: pass (lint, typecheck, unit, structure; worker ruff/mypy/pytest).

Also: YAML parse of three workflows OK; `firebase.json` / `.firebaserc` JSON OK.

### Next

PR review + Patrick configures production environment / branch protection / GCP (human gates). Marked Status `done` in this PR.

## 2026-12-09 — agent (follow-up)

Patrick: do not use Linear for Concourse C. Set `## Linear` back to `TBD`. No further Linear updates. Idle on PR #1 for CI/code only.
