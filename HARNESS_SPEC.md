# Harness spec

Mode: new repository (pjk1413/concourse-c, empty at start). Harness level: **Standard**. Built Dec 9, 2026.

## Product statement
A mobile-first travel discovery site that publishes exactly three getaway ideas per departure airport per day, with honest dated prices, and hands travelers to booking partners. Optional free accounts organize saved trips. No payments, no reservations. (docs/product/)

## Journeys (acceptance at the spec level)
1. Pick airport, dates, travelers → see today's three (specs 004, 015, 022).
2. Open a trip → understand area, price and why → go to a named partner with a disclosure (023, 024, 025).
3. Save a trip → optional sign-in (Google / email code) → My Trips with itinerary and budget (030–032).
4. Admin reviews research and publishes each origin's daily trio in Tower (010–014, 020, 021).
5. The home worker researches nightly and publishes through the API; the cloud survives it being offline (006, 011, 012, 027).

## Scope
In: the five journeys, light (default) and dark themes, Tower, worker. Out of v1: native apps, payments, email import (051, phase 2), ads, personalization.

## Topology and stack
Monorepo (pnpm + turbo + uv). Next 14 static exports (web, tower), Hono on Cloud Run (api), Python 3.12 + SQLite + systemd (worker), Supabase Postgres + Auth, Firebase Hosting. TypeScript strict; Python mypy strict.

## Harness components
AGENTS.md (CLAUDE.md symlink) · ARCHITECTURE.md · constitution · init.sh · specs/NNN-*/spec.md + progress.md (task source of truth) · pnpm specs board · structure check (9 invariants) · RLS and contrast sensor tests · Biome, Ruff, mypy · pre-commit hook · GitHub Actions CI with e2e · Playwright · .agents/skills (run-and-verify, drive-browser, review-change, parallel-work) · evaluator rubric · clean-state checklist · QUALITY_SCORE · tech-debt tracker.

## Decisions (defaults assumed, labelled)
- Task source: `specs/` folders, one per feature, Linear id slot in each (memory of Patrick's workflow).
- Merge policy: low-risk PRs auto-merge after green CI + rubric Accept; escalation items need Patrick (memory).
- Agents: Cursor team, parallel by lane with path ownership (request).
- No `.cursor/rules`; AGENTS.md is the single entry point (default).
- Worker in Python per operating strategy v2 (default; TypeScript would share types more easily; JSON Schema export bridges the gap).
- Tower as its own static app rather than a route in web (default: separate auth surface, noindex, smaller blast radius).

## Escalation
Auth/roles/RLS/secrets/encryption, applied migrations or contract field changes, data deletion, production systems, new external services or source hosts, provider capability flags, unclear behaviour.

## Open questions
See development-plan.md § Open questions.
