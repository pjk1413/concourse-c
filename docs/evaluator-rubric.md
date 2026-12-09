# Evaluator rubric (review-change skill)

Score each 0–2. Accept: all ≥1 and total ≥9. Revise: any 0 that can be fixed in the PR. Block: escalation item touched without approval, or a constitution principle broken.

| Dimension | 0 | 1 | 2 |
|---|---|---|---|
| Correctness | acceptance criteria unmet | met, edge cases untested | met with tests for edges (time zones, empty, errors) |
| Verification | no evidence | some commands recorded | every criterion has recorded evidence |
| Scope | edits outside Owns paths | minor spill, noted | only owned paths |
| Reliability | can fail silently | errors handled | errors handled, idempotent, logged structurally |
| Maintainability | files > 400 lines, duplication | readable | layered, typed at boundaries, small files |
| Handoff | progress.md missing | partial | next step and open questions written |
