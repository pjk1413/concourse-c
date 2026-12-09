# Development plan: Concourse C MVP

Owner: Patrick · Written Dec 9, 2026 · Status: active

## Goal

Launch the pilot described in `docs/product/operating-strategy-v2.md`: 10 departure airports (configurable), up to 30 domestic destinations, three published trips per origin per day, honest dated prices, partner handoffs, and free optional accounts with My Trips. Concourse C never takes payment or makes reservations.

**Pilot success** (business plan): the first verified affiliate commissions, accurate links and useful picks, and operations that take under a few hours a week.

## What exists today (initialization commit)

| Piece | State |
|---|---|
| Design system (`packages/ui`, Design System artifact) | Tokens (light default, dark), 14 components, contrast test |
| Screens (`design/screens/`, Design canvas) | 10 artboards: traveler mobile flow, desktop Today, Tower rotation and review |
| `packages/contracts` | Origin, Destination, Neighborhood, DailyManifest, PriceQuote, PartnerLink, ClickEvent + JSON Schema export |
| `packages/db` | Full initial migration (public, private traveler, ops), RLS on every table, RLS static tests |
| `apps/api` | Hono app, config, logging, origins domain through every layer, tests, Cloud Run Dockerfile |
| `apps/web` | Static Next app, theme boot (light default), departure form fed by the API, e2e |
| `apps/tower` | Static shell with sidebar |
| `apps/worker` | Python package: config, contract validation, SQLite run store with checkpoints, one job, systemd units, tests |
| Harness | AGENTS.md, structure check (9 invariants), pre-commit hook, CI, 32 specs |

## Stages (from the operating strategy) mapped to waves

| Strategy stage | Waves / specs | Exit condition |
|---|---|---|
| 0 · Access and legal | **000** (human) | Partner approvals, data-rights matrix, counsel memo. No public price claims before. |
| 1 · Research foundation | Wave 1 (001–007) + Wave 2 (010–015) | Registry, worker, source tracking, Tower review; 5 pilot destinations pass the quality gate. |
| 2 · Discovery MVP | Wave 3 (020–027) | 10 origins, daily manifests, pricing adapters, redirects, mobile web. |
| 3 · My Trips | Wave 4 (030–033) | Auth, saved trips, manual reservations, itinerary, budget, calendar; privacy tests. |
| 4 · Ancillary commerce | 040, 041 (refine first) | Activities catalogue, car links, transport guidance. |
| 5 · Booking intelligence | 050, 051 (refine first) | Partner event pilot, reporting, opt-in forwarding. |

## Waves and parallel lanes

Each spec owns a set of paths (its **Owns paths** section). Two agents never own the same path at the same time, so specs in the same wave run in parallel without merge conflicts.

```
Wave 1  ─ 001 contracts ─┬─▶ 003 api-foundation (after 001+002)
          002 db ────────┘   006 worker-foundation (after 001)
          004 web    005 tower    007 platform          ← start now, 5 agents in parallel
Wave 2  ─ 012 publish ─┬─▶ 013 review queue    014 quality gate (after 010)
          015 public reads   010 registry   011 research (after 006)
Wave 3  ─ 020 selection (011,012,014) ─▶ 021 rotation board
          022 web today (004,015)   023 trip detail (+025)   024 pricing   025 redirects ─▶ 026 link QA   027 ops
Wave 4  ─ 030 auth ─▶ 031 my trips ─▶ 032 budget, 033 privacy
Wave 5  ─ refine 040, 041, 050, 051, 060, 061 with Patrick first
```

**Critical path:** 001 → 003 → 012 → (011 via 006) → 014 → 020 → 021 → pilot. Keep one agent on it at all times.

**Suggested agent count:** Wave 1: 5 at once (001, 002, 004, 005, 007), then 003 and 006. Wave 2: 4–5. Wave 3: 5–6. More agents than ready specs only creates collisions: run `pnpm specs` to see what is READY.

## How work moves (summary; the protocol is in AGENTS.md)

1. Pick a READY spec (`pnpm specs`), set its Status to `in_progress` in its own `spec.md`, create branch `spec/NNN-slug` (worktree per agent).
2. Implement only inside **Owns paths**. Need a change elsewhere? Stop and note it in the spec's `progress.md`.
3. Verify: `./init.sh` + the spec's Verification items. Record evidence in the spec's `progress.md`.
4. Open a PR titled `NNN: title`, linking the spec and Linear issue. CI must be green.
5. Merge policy: low-risk PRs (no item from Escalate touched) may auto-merge; anything on the escalation list waits for Patrick.
6. Set Status to `done` in the PR that completes the spec.

## Human gates (Patrick)

| Gate | Blocks | When |
|---|---|---|
| 000 partner approvals + counsel | any public price, partner link launch | start now (weeks of lead time) |
| Supabase project, GCP/Firebase projects, secrets | 002 hosted parts, 003 deploy, 007 | before Wave 2 ends |
| Ubuntu server hardware + `install.sh` run | 006 on real hardware, 011 nightly runs | during Wave 2 |
| Google OAuth client, Resend domain (SPF/DKIM) | 030 | before Wave 4 |
| First production deploy of each app | launch | end of Wave 3 |

## Launch gates (operating strategy §06)

- Daily jobs recover from failure without duplicate publishing; every origin has a valid manifest or an explicit fallback.
- Prices pass representative route/date/party tests; redirects keep inputs and attribution.
- Legal review covers seller-of-travel, airfare and lodging advertising, disclosures, privacy and rental coverage referrals.
- Account isolation, deletion, secrets, backups and restore tests pass; no customer booking or payment functionality.

## Open questions (carried from the product docs)

- Primary affiliate partner and backup (Travelpayouts vs Expedia Creator vs KAYAK). Blocks 024 and 025 real adapters.
- Whether any partner supports a true single-checkout flight+hotel package link (else separate links, as designed).
- Initial 10 origins and 30 destinations (strategy) vs 2–3 pilot origins (business plan). The registry supports either; Gate 0 picks.
- Local model benchmark on the actual Ubuntu hardware (011 keeps LLM use optional).
- Display ads: off by default; no spec until an earnings threshold is set.
