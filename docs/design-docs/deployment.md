# Deployment

| App | Runs on | Config |
|---|---|---|
| apps/web | Firebase Hosting, site `web` (static export `out/`) | `NEXT_PUBLIC_API_BASE` at build |
| apps/tower | Firebase Hosting, site `tower` (static export, noindex) | `NEXT_PUBLIC_API_BASE`, Supabase anon URL/key at build |
| apps/api | Cloud Run, min instances 0, max instances capped | env from Secret Manager: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, worker token |
| apps/worker | Ubuntu Server at home, systemd timers, outbound HTTPS only | `/etc/concourse/worker.env` (see `apps/worker/.env.example`) |
| Database + auth | Supabase (prod project only; everything else local) | migrations in `packages/db/supabase/migrations` |

Production deploys are manual GitHub workflows with a required reviewer (spec 007). Agents never deploy. Planning cost: $2–45/month core (operating strategy §05).
