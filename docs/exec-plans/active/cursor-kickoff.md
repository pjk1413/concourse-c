# Cursor kickoff: running a team of agents

Cursor reads `AGENTS.md` automatically. Each agent gets **one spec**. Start one Cursor agent (Background Agent or a separate chat in its own worktree) per READY spec, with the prompt below.

## The one prompt (change the number)

```
Follow AGENTS.md. Your spec is specs/001-contracts-v1. Run ./init.sh first, claim the spec, work only inside its Owns paths,
verify every acceptance criterion, record evidence in its progress.md, and open a PR titled "001: <title>". Stop and ask on anything in Escalate.
```

## Wave 1: start these five now, in parallel

| Agent | Spec | Branch |
|---|---|---|
| A | 001 contracts-v1 (critical path) | spec/001-contracts-v1 |
| B | 002 db-foundation | spec/002-db-foundation |
| C | 004 web-foundation | spec/004-web-foundation |
| D | 005 tower-foundation | spec/005-tower-foundation |
| E | 007 platform-ci-deploy | spec/007-platform-ci-deploy |

When 001 merges: start **006 worker-foundation**. When 001 and 002 merge: start **003 api-foundation** (critical path).

## Between waves (Patrick, ~15 minutes)

1. `pnpm specs` to see what's READY.
2. Merge or review open PRs (`.agents/skills/review-change`); anything on an Escalate list needs you.
3. Create Linear issues for the next wave's specs and paste the KIT ids into each spec's `## Linear`.
4. Start one agent per READY spec, at most one per lane (api, web, tower, worker, db, contracts, platform).

## Reviewer agent (optional)

One extra agent with: `Use .agents/skills/review-change on PR #<n>. Post the rubric table as a comment. Do not push code.`

## Things only you can do

Gate 0 (spec 000), creating the Supabase/GCP/Firebase projects and secrets, the Ubuntu server setup, OAuth/Resend setup, and every production deploy. See the Human gates table in `development-plan.md`.
