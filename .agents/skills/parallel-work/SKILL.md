---
name: parallel-work
description: How several agents work on Concourse C at the same time without collisions.
---
- One agent = one spec = one branch `spec/NNN-slug` = one git worktree: `git worktree add ../cc-NNN -b spec/NNN-slug`.
- Pick only READY specs (`pnpm specs`). Claim by editing your spec's Status in your first commit and pushing quickly.
- Never edit files outside your spec's Owns paths. Shared surfaces are additive: new contract exports, new migration files, one route line in `apps/api/src/app.ts`.
- Rebase on main before opening the PR (`git fetch origin && git rebase origin/main`), rerun `./init.sh`.
- If another spec's PR changes something you depend on, rebase; don't copy its code.
- Blocked? Status `blocked (reason)`, write the question in progress.md and on the Linear issue, then stop.
