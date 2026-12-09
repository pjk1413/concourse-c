"""Source table for the initial spec set. Run `python3 tools/specs/generate.py` once to write specs/NNN-*/spec.md.
After generation the spec.md files are the source of truth (agents edit them); this table is kept for history only."""

S = []


def spec(id, slug, title, lane, wave, deps, owns, design, why, scope_in, scope_out, ac, verify, escalate, status="not_started"):
    S.append(dict(id=id, slug=slug, title=title, lane=lane, wave=wave, deps=deps, owns=owns, design=design, why=why,
                  scope_in=scope_in, scope_out=scope_out, ac=ac, verify=verify, escalate=escalate, status=status))


STD_VERIFY = ["`./init.sh` passes (lint, typecheck, unit, structure).", "Record commands run and their output summary in this folder's `progress.md`."]
STD_ESC = ["Any change to an existing migration, an existing contract field, auth, secrets or production config."]

# ───────────── Wave 0: human gate ─────────────
spec("000", "gate0-partners-legal", "Gate 0: partner approvals, data rights, counsel", "human", 0, [], ["docs/decisions/"], "none",
     "No live or estimated price may be shown publicly, and no partner link launched, until partners have approved us and counsel has reviewed the referral-only model (operating strategy §06 stage 0; business plan 'Decisions still required').",
     ["Apply to Travelpayouts, Expedia Creator, Viator; record approval, permitted link methods, SubID rules, reporting and caching rights.",
      "Fill the data-rights matrix `docs/decisions/provider-capabilities.md` (one row per provider capability flag).",
      "Counsel review: seller-of-travel classification for referral-only, airfare/lodging advertising, disclosures, privacy.",
      "Pick the first 2–3 pilot origins and up to 30 destinations."],
     ["Engineering work. Agents may draft documents for the human but may not mark this done."],
     ["Every provider row in the matrix has an approved-by name and date, or is explicitly 'denied'.",
      "Counsel memo summary in `docs/decisions/legal-review.md`.",
      "`ops.provider_capabilities` seed values match the matrix (applied by spec 024)."],
     ["Human sign-off recorded in `docs/decisions/`."],
     ["Everything: this spec is human-owned."], status="blocked (human: Patrick)")

# ───────────── Wave 1: foundations (all parallel after 001) ─────────────
spec("001", "contracts-v1", "Contracts v1: every shape the lanes share", "contracts", 1, [],
     ["packages/contracts/src/**", "packages/contracts/test/**", "packages/contracts/schemas/**"], "none",
     "Every lane builds against these schemas, so they come first and change by addition only. The worker validates against the exported JSON Schema.",
     ["Add: Place, ContentRevision, SourceRecord, PublishBundle (revisions + manifests + run id), TripGuide (destination detail response), PriceRequest (origin, destination, dates, party), TravelerTrip, TripItem (status enum from the account model), Reservation (no plaintext refs), ProviderCapability.",
      "API envelope types: `ApiError` { error: code, message, fix? } used by every route.",
      "Export all to JSON Schema; unit tests for every refine() rule."],
     ["Runtime code in apps."],
     ["All listed schemas exported from `@concourse/contracts` with JSDoc on every field.",
      "`TripItem.status` is exactly saved | clicked | booked | partner_confirmed | canceled.",
      "`PublishBundle` rejects a manifest whose slots or destinations repeat (reuses DailyManifest).",
      "JSON Schemas regenerated and committed; structure check passes."],
     STD_VERIFY + ["`pnpm --filter @concourse/contracts test` covers each refine()."],
     ["Renaming or removing an existing field (additive changes only without approval)."])

spec("002", "db-foundation", "Database foundation: local Supabase, typed access, RLS tests", "db", 1, ["001"],
     ["packages/db/**"], "none",
     "Migrations exist; this makes them runnable locally, proves RLS with a real Postgres and gives the API generated types.",
     ["`supabase/config.toml` for local dev; `pnpm --filter @concourse/db start|reset` wrappers.",
      "RLS integration tests against local Supabase (anon cannot read ops.*; user A cannot read user B's trips; tower_admin without aal2 cannot read drafts).",
      "Generated DB types (`supabase gen types`) committed to `packages/db/types.gen.ts`.",
      "Seed: 3 origins, 5 destinations with neighborhoods, one published manifest."],
     ["Creating the hosted Supabase project (human, see Escalate)."],
     ["`pnpm --filter @concourse/db reset` builds a fresh local DB with seed data.",
      "RLS integration suite passes and is wired into CI (job skipped with a clear message when Docker is unavailable).",
      "New migrations only; the init migration is not edited."],
     STD_VERIFY + ["Integration test output pasted in progress.md."],
     STD_ESC + ["Creating or configuring the hosted Supabase project (Patrick)."])

spec("003", "api-foundation", "API foundation: Supabase repos, auth, errors, deploy", "api", 1, ["001", "002"],
     ["apps/api/src/platform/**", "apps/api/src/app.ts", "apps/api/src/server.ts", "apps/api/src/domains/origins/**", "apps/api/Dockerfile", "apps/api/test/**"], "none",
     "Every later API spec plugs into these pieces: storage, three kinds of auth, one error format, request logs.",
     ["Supabase-backed OriginsRepo selected by DATA_SOURCE.",
      "Auth middleware in `platform/auth.ts`: `traveler` (Supabase JWT), `towerAdmin` (role tower_admin and aal2), `machine` (worker token, constant-time compare). Each returns 401/403 with ApiError.",
      "Uniform ApiError responses; request id + structured access log; per-IP rate limit on /out and /v1.",
      "Cloud Run notes in `docs/design-docs/deployment.md` (min instances 0, max instances cap, secrets from Secret Manager)."],
     ["Any domain beyond origins."],
     ["GET /v1/origins works against local Supabase seed.",
      "Tests prove each auth guard rejects a missing, expired and wrong-role token.",
      "No route returns a stack trace; all errors match ApiError."],
     STD_VERIFY + ["Container builds: `docker build -f apps/api/Dockerfile .` (skip with note if Docker unavailable)."],
     STD_ESC + ["Deploying to Cloud Run (human approves first deploy)."])

spec("004", "web-foundation", "Web foundation: routes, layout, departure prefs, a11y", "web", 1, ["001"],
     ["apps/web/**"], "01 Main, 08 DesktopToday (layout only)",
     "Gives the traveler site its skeleton so feature specs only add screens.",
     ["Routes (static export): `/`, `/trip/[slug]/` (pre-rendered per destination slug list from API at build), `/trips/`, `/signin/`.",
      "Responsive layout per design (single column < 720px, 3 columns ≥ 1024px).",
      "Departure prefs (origin, dates, party) in localStorage with validation; defaults: next Fri–Sun, 2 adults.",
      "Shared loading, empty and error states using Notice.",
      "axe-core accessibility check in e2e for every route; Firebase Hosting config `firebase.json` (site `web`)."],
     ["Real data for Today or trip detail (specs 022, 023)."],
     ["Every route renders in light and dark with no axe violations.",
      "Theme: first visit light; toggle persists (existing e2e keeps passing).",
      "Departure form keeps its values across reloads."],
     STD_VERIFY + ["`pnpm --filter @concourse/web build && CHROME_PATH=… pnpm test:e2e` passes."],
     STD_ESC)

spec("005", "tower-foundation", "Tower foundation: admin sign-in with MFA, protected shell", "tower", 1, ["001"],
     ["apps/tower/**"], "09 TowerRotation, 10 TowerReview (shell only)",
     "Tower publishes what travelers see, so it must be locked down before any admin screen exists.",
     ["Supabase Auth email sign-in + TOTP MFA enrolment/challenge; refuse to render any page without aal2 and role tower_admin.",
      "Sidebar shell as designed with ThemeToggle; admin API client that attaches the access token.",
      "Firebase Hosting config (site `tower`), `noindex`."],
     ["Feature pages (010, 013, 021, 025, 027)."],
     ["Without MFA a signed-in admin sees only the MFA enrolment screen.",
      "A non-admin account sees 'Not authorised' and no data.",
      "e2e covers both cases with a stubbed auth client."],
     STD_VERIFY,
     STD_ESC + ["Creating admin accounts or changing roles in the hosted project."])

spec("006", "worker-foundation", "Worker foundation: API client, guards, fetch, backups", "worker", 1, ["001"],
     ["apps/worker/**"], "none",
     "Every worker job needs the same safe plumbing: talk to the API with its machine token, stay within cost caps, fetch politely, survive power loss.",
     ["`api_client.py`: POST bundles to /internal/publish with token, retries with backoff, idempotency key = run id.",
      "`guards.py`: daily cost cap, bounded concurrency, per-host rate limits.",
      "`fetch.py`: allow-listed source hosts from config, robots.txt respected, archive raw responses compressed under data_dir with retention.",
      "Heartbeat push after each job; `install.sh` for the Ubuntu box (user, dirs, venv, systemd units); restic backup unit + restore test script."],
     ["Research logic (011), selection (020)."],
     ["A job interrupted mid-way resumes from its checkpoint (test).",
      "Fetch refuses a host not on the allow-list with a clear error.",
      "Cost cap exceeded → job stops, records failure, exits non-zero."],
     ["`cd apps/worker && uv run pytest && uv run ruff check src tests && uv run mypy`"] + STD_VERIFY[1:],
     STD_ESC + ["Anything run on the real Ubuntu server (Patrick runs install.sh)."])

spec("007", "platform-ci-deploy", "Platform: CI hardening and deploy pipelines (no prod deploys)", "platform", 1, [],
     [".github/**", "firebase.json", ".firebaserc", "docs/design-docs/deployment.md"], "none",
     "Agents merge often; CI is the safety net and deploys must be one reviewed click.",
     ["CI: cache pnpm + uv, run e2e with Playwright browsers, upload Playwright report.",
      "Deploy workflows (manual `workflow_dispatch`, environment `production` with required reviewer): Firebase Hosting (web, tower), Cloud Run (api) via Workload Identity Federation.",
      "Branch protection guidance in docs."],
     ["Running a production deploy."],
     ["CI green on main and required for merge.", "Deploy workflows exist and refuse to run without approval."],
     STD_VERIFY,
     STD_ESC + ["Creating GCP/Firebase projects, service accounts or secrets (Patrick)."])

# ───────────── Wave 2: research foundation ─────────────
spec("010", "registry-admin", "Destination registry: admin API + Tower screens", "api+tower", 2, ["003", "005"],
     ["apps/api/src/domains/registry/**", "apps/tower/src/app/destinations/**", "apps/tower/src/app/origins/**", "packages/db/supabase/migrations/*_registry*.sql"], "Tower nav: Destinations, Origins",
     "Adding a destination creates a research backlog, not a deployment (operating strategy §01).",
     ["/admin CRUD for origins, destinations, neighborhoods, places; CSV import for origins.",
      "Tower list + edit screens; destination page shows readiness checklist (filled by 014)."],
     ["Research automation."],
     ["Creating a destination makes it appear in the worker's research backlog endpoint (`GET /internal/backlog`).",
      "Disabled origins disappear from GET /v1/origins."],
     STD_VERIFY, STD_ESC)

spec("011", "research-pipeline", "Worker research pipeline with provenance", "worker", 2, ["006"],
     ["apps/worker/src/concourse_worker/jobs/research.py", "apps/worker/src/concourse_worker/research/**", "apps/worker/tests/**"], "none",
     "Destination knowledge improves daily from sources, never from model memory (operating strategy §01).",
     ["Pick 3–5 destinations by freshness, gaps and upcoming demand (from /internal/backlog).",
      "Fetch allow-listed sources; extract structured facts with source URL, retrieval time, confidence, validity window, content rights.",
      "Deduplicate entities; flag conflicting claims; produce ContentRevision items in a PublishBundle.",
      "LLM behind an interface (`llm.py`): local Ollama or external, off by default; never asked for prices, reviews or opening hours."],
     ["Publishing (012)."],
     ["A recorded-fixture run produces revisions that validate against ContentRevision.",
      "A fact with no source URL is dropped and logged.",
      "Unit test proves price/hours prompts are refused by the LLM wrapper."],
     ["`uv run pytest` with recorded fixtures (no live network in tests)."] + STD_VERIFY[1:], STD_ESC + ["Adding a new source host to the allow-list."])

spec("012", "publish-endpoint", "Publication endpoint: worker → API, atomic and idempotent", "api", 2, ["003"],
     ["apps/api/src/domains/publication/**"], "none",
     "The single door through which research reaches the cloud. Cloud validation controls publication (operating strategy §05).",
     ["POST /internal/publish (machine auth): PublishBundle → content_revisions (pending) and daily_manifests (draft).",
      "Idempotent by run id; re-sending a bundle changes nothing.",
      "POST /admin/revisions/:id/approve|reject and /admin/manifests/:origin/:date/approve: approval writes public tables in one transaction.",
      "Heartbeat endpoint POST /internal/heartbeat."],
     ["Tower UI (013, 021)."],
     ["Invalid bundle → 422 with every contract error listed.",
      "Approve is atomic: a failure mid-way leaves public tables unchanged (test).",
      "A published manifest is never mutated; a change creates version n+1 in draft."],
     STD_VERIFY, STD_ESC)

spec("013", "tower-review-queue", "Tower review queue", "tower", 2, ["005", "012"],
     ["apps/tower/src/app/review/**"], "10 TowerReview",
     "A person approves every material edit before travelers see it.",
     ["Queue grouped by kind with filters (All, Content, Rotation, Links), ReviewRow with source, confidence and before/after.",
      "Approve / Reject call the 012 endpoints; optimistic update with rollback on error."],
     ["Bulk approve (later)."],
     ["Matches the design in light and dark.", "Rejected items never reach public tables (API test from 012 + e2e)."],
     STD_VERIFY, STD_ESC)

spec("014", "quality-gate", "Destination quality gate", "api", 2, ["010", "012"],
     ["apps/api/src/domains/quality/**"], "Tower destination page checklist",
     "Only destinations with enough verified content enter rotation (operating strategy §01, initial quality gate).",
     ["Rules: ≥2 neighborhoods (one recommended), arrival guidance, ≥3 dining and ≥3 sightseeing ideas, ≥1 verified activity option or free alternative; carNeed set.",
      "`destinations.ready` recomputed after each approval; Tower shows the checklist."],
     [],
     ["A destination missing arrival guidance is not ready and the checklist says why.", "Unit tests per rule."],
     STD_VERIFY, STD_ESC)

spec("015", "api-public-reads", "Public read API: manifests and trip guides", "api", 2, ["003"],
     ["apps/api/src/domains/discovery/**"], "02 Today, 03 TripDetail (data)",
     "The web needs today's three and a destination guide, cache-friendly and without login.",
     ["GET /v1/manifests/:origin/today (origin-local date) and /v1/manifests/:origin/:date.",
      "GET /v1/guides/:destinationSlug → TripGuide (neighborhoods, why, getting around, things to do).",
      "Fallback: no manifest for today → last published one with `stale: true`; never invent trips."],
     ["Prices (024)."],
     ["Local date computed from the origin's time zone (tests around midnight and DST).",
      "Responses validate against contracts; cache headers set (s-maxage 300)."],
     STD_VERIFY, STD_ESC)

# ───────────── Wave 3: discovery MVP ─────────────
spec("020", "daily-selection", "Daily selection: three per origin per local day", "worker", 3, ["011", "012", "014"],
     ["apps/worker/src/concourse_worker/jobs/select.py", "apps/worker/src/concourse_worker/selection/**"], "none",
     "Publish three distinct destinations per origin with a versioned manifest before each origin's local day starts (operating strategy §02).",
     ["Eligible routes: ready destinations, not same city, practical flight time.",
      "Score: affordability 40, duration/schedule 25, seasonality 15, content readiness 10, rotation diversity 10 (weights in config).",
      "Diversity: three different cities and appeals; avoid yesterday's identical trio; per-route cooldown (config, default 14 days).",
      "Assemble DailyManifest drafts; send via PublishBundle before local midnight minus 1h."],
     ["Live pricing calls (background live searches are not permitted)."],
     ["Deterministic given the same inputs and seed (test).", "Fewer than 3 eligible → draft with the gap flagged, never padding with ineligible ones."],
     STD_VERIFY, STD_ESC)

spec("021", "tower-rotation-board", "Tower daily rotation board", "tower", 3, ["005", "012", "020"],
     ["apps/tower/src/app/page.tsx", "apps/tower/src/app/rotation/**"], "09 TowerRotation",
     "One screen to see and publish tomorrow's boards for every origin.",
     ["Origins × slots table, worker/price/link stats, warnings, publish-all-ready, per-slot replace (creates version n+1 → review)."],
     [],
     ["Matches design; publish-all only publishes origins with three valid slots."],
     STD_VERIFY, STD_ESC)

spec("022", "web-today", "Web: departure form and today's three", "web", 3, ["004", "015"],
     ["apps/web/src/app/page.tsx", "apps/web/src/features/today/**"], "01 Main, 02 Today, 08 DesktopToday",
     "The core experience: pick an airport, see exactly three trips (business plan §2).",
     ["First visit: departure form (01). Returning: today's board (02/08) with summary bar and Change.",
      "Three TripCards from /v1/manifests, PriceTag per card from 024 (or 'Check prices' until 024 ships).",
      "Why-these-three and commission notices; 'Tomorrow' teaser; save star (local for guests; prompts sign-in after 030)."],
     ["Email digest signup backend (061)."],
     ["Always exactly three cards or an explicit fallback notice.", "Matches designs in light and dark at 390px and 1280px (Playwright screenshots attached to PR)."],
     STD_VERIFY + ["e2e: departure → today → trip detail link."], STD_ESC)

spec("023", "web-trip-detail", "Web: trip detail and partner handoff", "web", 3, ["004", "015", "025"],
     ["apps/web/src/app/trip/**", "apps/web/src/features/trip/**"], "03 TripDetail, 04 Handoff",
     "Make the recommendation credible and the handoff honest: partner named, what carries over, commission disclosed.",
     ["Sections as designed: route flaps, price breakdown, why now, where to stay, book it (hotel first), getting around, while you're there.",
      "Handoff sheet before leaving; PartnerLink → /out/:linkId; disclosure Notice on the same screen."],
     [],
     ["No partner host appears in the built JS (structure check).", "Disclosure visible above the first partner link at 390px."],
     STD_VERIFY, STD_ESC)

spec("024", "pricing", "Pricing: capability flags, adapters, quotes", "api", 3, ["003", "015"],
     ["apps/api/src/domains/pricing/**", "packages/db/supabase/migrations/*_pricing*.sql"], "PriceTag states",
     "Prices must be evidence-based, dated and licensed; no unsupported guarantees (operating strategy §02 pricing contract).",
     ["ProviderAdapter interface + FakeProvider (tests/dev) + TravelpayoutsAdapter behind capability flags (default deny).",
      "GET /v1/prices?origin&destination&depart&return&party → PriceQuote; live only within TTL; estimate only from permitted observations with ≥2 sources; else unavailable.",
      "Mandatory taxes and fees included in totals; optional extras excluded and named."],
     ["Showing real provider prices publicly before Gate 0 (spec 000)."],
     ["With all flags false every quote is 'unavailable' (test).", "Expired live → unavailable via effectivePrice (test)."],
     STD_VERIFY, STD_ESC + ["Turning any capability flag on in production."])

spec("025", "affiliate-redirects", "Affiliate redirects and partner links", "api+tower", 3, ["003"],
     ["apps/api/src/domains/links/**", "apps/tower/src/app/links/**"], "04 Handoff, Tower Partner links",
     "Every outbound click is logged without personal data and only goes to approved hosts (technical architecture §7).",
     ["GET /out/:linkId: resolve ops.partner_links, check status and allowed_host over HTTPS, fill dates/party from query params with an allow-list, append permitted subID, log ClickEvent, 302.",
      "Tower: list/edit/test links."],
     [],
     ["Unknown, disabled or off-host link → 404 page, nothing logged as a click.", "No email or user id ever in the redirect URL (test)."],
     STD_VERIFY, STD_ESC)

spec("026", "link-qa", "Daily partner link QA", "worker", 3, ["006", "025"],
     ["apps/worker/src/concourse_worker/jobs/link_qa.py"], "Tower rotation stats",
     "Broken links are disabled before travelers hit them.",
     ["Fetch each active link (HEAD/GET, no cookies), check landing host and that dates survive; report to /internal/links/report → status broken."],
     [],
     ["A link redirecting to a dateless search is reported broken (fixture test)."],
     STD_VERIFY, STD_ESC)

spec("027", "ops-monitoring", "Ops: heartbeat, missed-run alerts, Tower jobs page", "api+tower", 3, ["012", "005"],
     ["apps/api/src/domains/ops/**", "apps/tower/src/app/jobs/**"], "Tower: Jobs and worker",
     "The cloud must notice when the home server stops (operating strategy §05).",
     ["Scheduled check (Cloud Scheduler → /internal/checks): no heartbeat for 26h or any origin without a manifest 1h before its day → email admin via Resend.",
      "Tower Jobs page: last runs, durations, errors, cost so far today."],
     [],
     ["Alert fires once per incident (dedupe) and resolves when healthy (tests)."],
     STD_VERIFY, STD_ESC + ["Configuring Resend or Cloud Scheduler in production."])

# ───────────── Wave 4: My Trips ─────────────
spec("030", "auth", "Traveler accounts: Google and email code", "web+api", 4, ["003", "004"],
     ["apps/web/src/app/signin/**", "apps/web/src/features/auth/**", "apps/api/src/domains/me/**"], "05 SignIn",
     "Registration is optional and offered at the moment of saving (operating strategy §03).",
     ["Supabase Auth: Google OAuth and email one-time code (Resend SMTP). No passwords, SMS, Apple or passkeys at launch.",
      "Guest saved items in localStorage migrate to the account after sign-in; profile theme sync."],
     ["Marketing email (separate opt-in)."],
     ["Sign-in never required to browse, check prices or follow links (e2e).", "Codes and tokens never logged (test on log output)."],
     STD_VERIFY, STD_ESC + ["OAuth client and SMTP setup in production (Patrick)."])

spec("031", "my-trips", "My Trips: saved ideas, trips, itinerary", "web+api", 4, ["030", "025"],
     ["apps/web/src/app/trips/**", "apps/web/src/features/trips/**", "apps/api/src/domains/trips/**"], "06 MyTrips, 07 TripPlan",
     "Turn discovery into a reusable trip organizer.",
     ["CRUD for trips and trip items; statuses saved → clicked → booked (traveler says) → partner_confirmed → canceled.",
      "'Did you book?' prompt after an outbound click on that item; never infer booked from a click."],
     ["Partner event matching (050)."],
     ["User A cannot read or change user B's trips (API test with two JWTs).", "Matches designs."],
     STD_VERIFY, STD_ESC)

spec("032", "budget-calendar", "Budget and calendar export", "web+api", 4, ["031"],
     ["apps/web/src/features/trips/budget/**", "apps/api/src/domains/trips/ics.ts"], "07 TripPlan budget",
     "Planned vs recorded spending and a calendar file.",
     ["Planned (from items) vs recorded (reservations, expenses); .ics export per trip."], [],
     ["ICS validates (parser test) and uses origin/destination time zones correctly."], STD_VERIFY, STD_ESC)

spec("033", "account-privacy", "Account export, deletion, encrypted references", "api", 4, ["031"],
     ["apps/api/src/domains/me/privacy/**"], "none",
     "Travelers own their data; reservation references are sensitive.",
     ["Export all of a user's rows as JSON; delete account (cascades); encrypt confirmation refs (envelope key from Secret Manager)."], [],
     ["After deletion no row references the user (test).", "Ciphertext only in reservations.confirmation_ref_enc."],
     STD_VERIFY, STD_ESC + ["Key management choices."])

# ───────────── Wave 5: ancillary and growth (refine before starting) ─────────────
for id_, slug, title, why in [
    ("040", "activities", "Activities catalogue (Viator first)", "Optional activities by neighborhood, date and interest, with free options alongside (operating strategy §04)."),
    ("041", "transport-cars", "Transport guidance and car links", "Car need per destination, airport transfer options, rental search links with charges disclosed (operating strategy §04)."),
    ("050", "partner-events", "Partner booking events and commission ledger", "Import partner-reported bookings and commissions; never infer from clicks (operating strategy §03 reservation ingestion)."),
    ("051", "email-forwarding", "Confirmation email forwarding (phase 2)", "Opt-in trip alias that extracts itinerary fields with user review; strict retention (operating strategy §03)."),
    ("060", "funnel-metrics", "Funnel and revenue metrics", "Sessions → card views → outbound CTR → partner bookings → realized commission per 1,000 sessions (business plan, metrics that matter)."),
    ("061", "daily-email", "Daily board email digest", "Opt-in email with tomorrow's three for an origin (business plan, habit)."),
]:
    spec(id_, slug, title, "tbd", 5, ["000"], ["(set when refined)"], "none", why,
         ["Refine this spec with Patrick before starting: scope, owned paths, acceptance criteria."], [],
         ["Spec refined and approved (Status moves from needs_refinement to not_started)."],
         STD_VERIFY, ["Starting work before refinement."], status="needs_refinement")
