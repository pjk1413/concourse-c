# 011 · Worker research pipeline with provenance

## Status
not_started

## Linear
TBD

## Lane
worker

## Wave
2

## Depends on
006

## Owns paths
- apps/worker/src/concourse_worker/jobs/research.py
- apps/worker/src/concourse_worker/research/**
- apps/worker/tests/**

## Design
none

## Why
Destination knowledge improves daily from sources, never from model memory (operating strategy §01).

## Scope
In:
- Pick 3–5 destinations by freshness, gaps and upcoming demand (from /internal/backlog).
- Fetch allow-listed sources; extract structured facts with source URL, retrieval time, confidence, validity window, content rights.
- Deduplicate entities; flag conflicting claims; produce ContentRevision items in a PublishBundle.
- LLM behind an interface (`llm.py`): local Ollama or external, off by default; never asked for prices, reviews or opening hours.

Out:
- Publishing (012).

## Acceptance criteria
- [ ] A recorded-fixture run produces revisions that validate against ContentRevision.
- [ ] A fact with no source URL is dropped and logged.
- [ ] Unit test proves price/hours prompts are refused by the LLM wrapper.

## Verification
- `uv run pytest` with recorded fixtures (no live network in tests).
- Record commands run and their output summary in this folder's `progress.md`.

## Escalate
- Any change to an existing migration, an existing contract field, auth, secrets or production config.
- Adding a new source host to the allow-list.
