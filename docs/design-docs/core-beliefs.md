# Core beliefs

When a spec is silent, decide with these, then write the decision in the spec's progress log.

- Parse, don't trust: every boundary (HTTP in/out, DB rows, worker bundles, env) is parsed with `@concourse/contracts` or a local zod/JSON Schema.
- One source of truth per fact: tokens in `packages/ui/tokens.json`, schemas in `packages/contracts`, status in each `spec.md`.
- Fail loudly at startup (config), quietly for travelers (fallback content, never a stack trace).
- Idempotent jobs: same run id → same result; publishing twice changes nothing.
- Time: store UTC; compute the board's day in the origin's IANA time zone; test midnight and DST.
- Copy: short, warm, plain (`design/README.md` voice). No superlatives, no urgency, no emoji.
- Cost: scale to zero; cap instances, request rates and daily worker spend.
