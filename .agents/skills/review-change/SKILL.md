---
name: review-change
description: Review a spec's PR before merge using the evaluator rubric.
---
1. Read the spec; list its acceptance criteria and Owns paths.
2. `git diff main...HEAD --stat`: anything outside Owns paths? → Revise (or Block if it touches an Escalate item).
3. Run `./init.sh` and the spec's Verification; compare with the evidence in its progress.md.
4. Score with `docs/evaluator-rubric.md`; write the score table as a PR comment with Accept / Revise / Block.
5. Low-risk Accept (no Escalate items) may auto-merge; everything else waits for Patrick.
