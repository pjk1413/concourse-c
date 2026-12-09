# Architecture

Concourse C publishes three getaway ideas per departure airport per day and sends travelers to booking partners. It never takes payment or makes reservations. Product source of truth: `docs/product/` (operating strategy v2 wins where documents disagree).

## Topology

```
                 ┌──────────────────────── cloud (always on) ────────────────────────┐
 traveler ──▶ apps/web   (Next.js static export, Firebase Hosting)                     │
 admin    ──▶ apps/tower (Next.js static export, Firebase Hosting, MFA)                │
                 │  HTTPS (JSON, @concourse/contracts)                                 │
                 ▼                                                                    │
              apps/api   (Hono on Cloud Run, min instances 0)  ──▶ Supabase Postgres  │
                 ▲   /v1/* public reads · /out/:id redirects · /me/* traveler (JWT)   │  + Supabase Auth
                 │   /admin/* Tower (JWT, tower_admin + MFA) · /internal/* worker     │
                 └──────────────────────────────────────────────────────────────────────┘
                 ▲  HTTPS, machine token, outbound only (no inbound ports at home)
              apps/worker (Python on a home Ubuntu server, systemd timers, SQLite)
                 research → validate → stage revisions → select daily trio → publish
```

- **Cloud keeps working when the worker is offline.** The web serves the last published manifest and evergreen guides; expired quotes are never shown as live.
- **The worker never touches the database or traveler data.** It sends validated bundles to `POST /internal/publish`; the API validates them again and writes.
- **Partner targets never reach the browser.** Every outbound link is `GET /out/:linkId` on the API, which logs the click and redirects to an allow-listed host.

## Workspaces

| Path | What | Language | Deploys to |
|---|---|---|---|
| `apps/web` | Traveler site: Today, trip detail, handoff, sign-in, My Trips | TS, Next 14 static export | Firebase Hosting (site `web`) |
| `apps/tower` | Admin: registry, review queue, rotation, links, jobs | TS, Next 14 static export | Firebase Hosting (site `tower`) |
| `apps/api` | Cloud API: reads, redirects, traveler data, admin, publication | TS, Hono, Node 22 | Cloud Run |
| `apps/worker` | Local research, curation, link QA, publication client | Python 3.12, SQLite | Ubuntu server (systemd) |
| `packages/contracts` | Shared schemas (zod) + exported JSON Schema for Python | TS | library |
| `packages/ui` | Design tokens + React components (source of the Design System artifact) | TS/React | library |
| `packages/db` | Supabase migrations, RLS, seed | SQL | Supabase |

## Dependency rules (enforced by `tools/structure/check.mjs`)

```
packages/contracts  ← zod only
packages/ui         ← react only
apps/web, apps/tower ← @concourse/ui, @concourse/contracts   (never hono, never another app)
apps/api            ← @concourse/contracts                    (never ui/react/next)
apps/worker         ← packages/contracts/schemas/*.json       (never a DB client or key)
```

No app imports another app. Shared types live in contracts; shared UI lives in ui; everything else crosses an HTTP boundary.

## Layers inside `apps/api`

Each domain is a folder `src/domains/<domain>/` with:

```
repo.ts     storage only (Supabase or memory). Parses rows with contracts at the boundary.
service.ts  business rules. Takes repos as arguments. No HTTP.
routes.ts   Hono routes. Parses input with contracts, calls the service, shapes the response.
```

Imports flow `repo → service → routes` only. Domains never import each other; `src/app.ts` wires services together. Cross-cutting code (config, logging, auth middleware) lives in `src/platform/` and is passed in, not imported ad hoc.

## Layers inside `apps/worker`

`config.py` (env, once) → `contracts.py` (validation) → `store.py` (SQLite runs, checkpoints, heartbeat) → `jobs/*.py` (one function per job, re-runnable with the same run id) → `cli.py` (wiring, the only entry point). Jobs never import the CLI.

## Data zones

See `docs/design-docs/data-zones.md`. In short: **public content** (readable, written only by the API after approval), **private traveler** data (RLS: owner only), **operations** (`ops` schema: clicks, partner events, money, research; no client access). Every table enables RLS; `packages/db/test/rls.test.ts` fails otherwise.

## Pricing contract

`PriceQuote` is `live | estimate | unavailable` (`packages/contracts/src/pricing.ts`). The API decides the state from provider capability flags (`ops.provider_capabilities`, default deny) and TTLs; the UI renders `PriceTag` and never upgrades a state. No number is shown without `includes` and `checkedAt`.

## Theming

Light is the default theme for every first visit; Dark is offered via `ThemeToggle` and stored in `localStorage` (`cc-theme`) and, when signed in, `profiles.theme`. Tokens: `packages/ui/tokens.json` → `dist/tokens.css`. Apps use `var(--token)` only; raw colours fail the structure check.
