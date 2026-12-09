# Quality score

Grades A–D per area; update when a spec lands. Initial grades (Dec 9, 2026).

| Area | Grade | Why |
|---|---|---|
| packages/ui | B | Tokens + 14 components, contrast tested; no component unit tests yet |
| packages/contracts | B | Core schemas + refine tests; v1 additions pending (001) |
| packages/db | B | Full schema with RLS static tests; no live RLS tests yet (002) |
| apps/api | C | One domain end to end; no auth, no Supabase repo (003) |
| apps/web | C | Shell, theme, departure form, e2e; no real screens (004, 022) |
| apps/tower | D | Static shell only (005) |
| apps/worker | C | Store, checkpoints, contract validation; no real jobs (006, 011) |
