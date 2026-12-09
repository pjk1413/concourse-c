# AGENTS.md — Concourse C

Concourse C shows travelers exactly three getaways from their airport each day and sends them to booking partners. We never take payment or make reservations. This file is the map; depth lives in `docs/`.

## Start every session

1. `./init.sh` — installs, verifies (lint, types, unit tests, structure check). It must pass before you change anything. If it fails on a clean checkout, fix that first or stop and report.
2. `pnpm specs` — the board. Status lives only in each `specs/NNN-*/spec.md`.
3. Read your spec, its `progress.md`, and the docs it links. Read `ARCHITECTURE.md` once per session.

## Current work

Wave 1 is open. READY now, in parallel: **001** contracts-v1, **002** db-foundation, **004** web-foundation, **005** tower-foundation, **007** platform-ci-deploy. Next: 003 (after 001+002), 006 (after 001). Critical path: 001 → 003 → 012 → 014 → 020. Plan: `docs/exec-plans/active/development-plan.md`.

## One spec at a time (parallel agents)

- Claim: set `## Status` to `in_progress (agent name, date)` in that spec only. Branch `spec/NNN-slug`; use your own git worktree.
- Stay inside the spec's **Owns paths**. Need to touch anything else? Write it in the spec's `progress.md` and stop; don't edit files another spec owns.
- Shared surfaces change by **addition only**: new contract exports, new migration files (never edit an applied migration), one new line in `apps/api/src/app.ts` per domain.
- Never edit another spec's `spec.md` or `progress.md`.

## Definition of done

- Every acceptance criterion in the spec is met and checked off.
- `./init.sh` passes; the spec's Verification commands pass. E2E: `pnpm --filter @concourse/web build && pnpm test:e2e` (set `CHROME_PATH` if Playwright can't download browsers).
- Evidence (commands run and results) appended to the spec's `progress.md`.
- UI work matches the screen in `design/screens/` in **light and dark** and uses `@concourse/ui` components and tokens.
- PR titled `NNN: <title>`, body links the spec and Linear issue, lists what was verified. Status set to `done` in that PR.
- Leave the tree clean: `docs/clean-state-checklist.md`.

## Rules that are checks (fix messages tell you how)

- `pnpm test:structure` — dependency edges, API layering, tokens-only colours, partner hosts only via `/out/:id`, worker never touches the DB, 400-line files, fresh JSON Schemas, spec sections.
- `packages/db` tests — every table enables RLS; public tables have policies; `ops` is closed to clients.
- `packages/ui` tests — every text colour pair passes WCAG AA in both themes.
- Biome (TS) and Ruff + mypy strict (Python): no `console.log`, no `print`.
- When you make the same mistake twice, add a check for it.

## Product rules you must not break

- Exactly three trips per origin per local day; picks are editorial, never paid.
- A price is `live`, `estimate` or `unavailable`, always with what it includes and when it was checked. Never invent a number or a range. The API decides; the UI never upgrades.
- Every partner link goes through `/out/:linkId` with an affiliate disclosure on the same screen.
- Never infer a booking from a click. `booked` is what the traveler says; `partner_confirmed` comes from partner events.
- Light theme by default; dark via the toggle. Browsing never requires an account.

## Escalate: stop and ask Patrick (comment on the Linear issue, then stop)

- Auth, roles, RLS policies, secrets, encryption, payments of any kind.
- Editing an applied migration or an existing contract field; deleting data.
- Anything that touches production: deploys, hosted Supabase, GCP, Firebase, DNS, the Ubuntu server.
- New external services, partner APIs, source hosts, or turning on a provider capability flag.
- Behaviour the spec doesn't settle. Mark the spec `blocked (question)` and write the question in `progress.md`.

## Where things are

| Need | Look in |
|---|---|
| Product intent | `docs/product/` (operating strategy v2 wins conflicts) |
| Architecture, layers, data zones | `ARCHITECTURE.md`, `docs/design-docs/` |
| The plan, waves, gates | `docs/exec-plans/active/development-plan.md` |
| Screens | `design/screens/*.dc.html` (+ `design/README.md`) |
| Tokens, components | `packages/ui` (`tokens.json`, `src/components/`) |
| Shared schemas | `packages/contracts/src/` |
| How to run, test, drive a browser, review | `.agents/skills/` |
| Review rubric, clean state | `docs/evaluator-rubric.md`, `docs/clean-state-checklist.md` |
| Harness decisions | `HARNESS_SPEC.md`, `.specify/memory/constitution.md` |

## Commands

```
./init.sh                         install + verify (RUN_START_COMMAND=1 to also start dev servers)
pnpm dev                          api :8080, web :3000, tower :3001
pnpm verify                       lint + typecheck + unit + structure
pnpm specs                        spec board
pnpm --filter <pkg> <script>      one workspace (e.g. @concourse/api test)
cd apps/worker && uv run pytest   worker tests (also ruff, mypy)
```
