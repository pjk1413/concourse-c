# Concourse C

Three trips. Your next getaway. Every morning, three short getaways from your airport, each with a neighborhood to stay in and an honest price. Trusted partners handle the booking.

- **Agents (Cursor, Claude Code, …): start at [AGENTS.md](AGENTS.md).**
- Plan: [docs/exec-plans/active/development-plan.md](docs/exec-plans/active/development-plan.md) · Cursor team setup: [cursor-kickoff.md](docs/exec-plans/active/cursor-kickoff.md)
- Architecture: [ARCHITECTURE.md](ARCHITECTURE.md) · Product: [docs/product/](docs/product/) · Design: [design/](design/)

```
apps/web      traveler site (Next.js static → Firebase Hosting)
apps/tower    admin (Next.js static → Firebase Hosting)
apps/api      cloud API (Hono → Cloud Run)
apps/worker   local research worker (Python → Ubuntu server)
packages/ui · packages/contracts · packages/db
```

Requirements: Node 22, pnpm 10 (`corepack enable`), uv. Then `./init.sh`.
