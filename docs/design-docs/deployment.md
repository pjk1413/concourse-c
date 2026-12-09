# Deployment

| App | Runs on | Config |
|---|---|---|
| apps/web | Firebase Hosting, site `web` (static export `out/`) | `NEXT_PUBLIC_API_BASE` at build |
| apps/tower | Firebase Hosting, site `tower` (static export, noindex) | `NEXT_PUBLIC_API_BASE`, Supabase anon URL/key at build |
| apps/api | Cloud Run, min instances 0, max instances capped | env from Secret Manager: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, worker token |
| apps/worker | Ubuntu Server at home, systemd timers, outbound HTTPS only | `/etc/concourse/worker.env` (see `apps/worker/.env.example`) |
| Database + auth | Supabase (prod project only; everything else local) | migrations in `packages/db/supabase/migrations` |

Production deploys are manual GitHub workflows with a required reviewer (spec 007). Agents never deploy. Planning cost: $2–45/month core (operating strategy §05).

## Repo wiring (this spec)

| File | Role |
|---|---|
| `.github/workflows/ci.yml` | Required checks on PRs and `main`: Node verify + Playwright e2e (pnpm cache, Playwright browser cache, report artifact); worker lint/type/test (uv cache). |
| `.github/workflows/deploy-hosting.yml` | `workflow_dispatch` → environment `production` → Firebase Hosting for `web` / `tower`. |
| `.github/workflows/deploy-api.yml` | `workflow_dispatch` → environment `production` → Cloud Run for `api` via Workload Identity Federation. |
| `firebase.json` | Multi-site Hosting: `web` → `apps/web/out`, `tower` → `apps/tower/out` (tower sends `X-Robots-Tag: noindex`). |
| `.firebaserc` | Project + hosting targets. Project id is a placeholder until Patrick creates GCP/Firebase. |

## Branch protection (Patrick, GitHub settings)

On `main`:

1. Require a pull request before merging; dismiss stale reviews on new commits.
2. Require status checks to pass before merging: `node` and `worker` (workflow `ci`).
3. Require conversation resolution before merging.
4. Do not allow force pushes or deletions.
5. Optionally require linear history.

CI is the merge gate. Agents do not merge when CI is red.

## Production environment approval (Patrick, GitHub settings)

Create Environment **`production`** on the repo:

1. Required reviewers: Patrick (at least one human). Deploy jobs refuse to start until approved.
2. Deployment branches: restrict to `main` only.
3. Optional wait timer if you want a cool-off; not required.

Both deploy workflows set `environment: production`. Without that approval rule they can still be triggered — configure the environment before the first real deploy.

## Workload Identity Federation and secrets (Patrick — escalate)

Do **not** create these from an agent. When ready:

1. GCP project (placeholder in `.firebaserc`: `concourse-c-prod`), enable Firebase Hosting, Cloud Run, Artifact Registry, Secret Manager, IAM Credentials API.
2. Firebase Hosting sites matching `.firebaserc` targets (`concourse-c-web`, `concourse-c-tower`) and link them as Hosting targets `web` / `tower`.
3. GitHub → GCP Workload Identity Federation pool + provider for this repo; deploy service account with least privilege to push images, deploy Cloud Run, and deploy Firebase Hosting.
4. Repository **Variables** (Environment `production` preferred):

| Variable | Used by |
|---|---|
| `GCP_WORKLOAD_IDENTITY_PROVIDER` | both deploy workflows |
| `GCP_SERVICE_ACCOUNT` | both deploy workflows |
| `GCP_PROJECT_ID` | both deploy workflows |
| `GCP_REGION` | `deploy-api` (e.g. `us-central1`) |
| `ARTIFACT_REGISTRY_REPO` | `deploy-api` |
| `CLOUD_RUN_SERVICE` | `deploy-api` (e.g. `concourse-api`) |
| `CLOUD_RUN_MAX_INSTANCES` | `deploy-api` (cap; e.g. `5`) |
| `NEXT_PUBLIC_API_BASE` | `deploy-hosting` build |
| `NEXT_PUBLIC_SUPABASE_URL` | tower build |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | tower build |

5. Cloud Run runtime secrets in Secret Manager (bound on the service, not in GitHub): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, worker machine token. Wire them when the first human-approved API deploy happens.

## How to deploy (humans only)

1. Merge to `main` with green CI.
2. Actions → `deploy-hosting` or `deploy-api` → Run workflow.
3. Approve the `production` environment request.
4. Watch the run; do not re-run blindly on failure — check logs first.

No agent may click deploy or create production credentials.
