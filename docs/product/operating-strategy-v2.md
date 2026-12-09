# Operating strategy & development plan

December 2026 \| Revision 2 — Local-first architecture and accounts

Build a mobile-first travel discovery platform that continuously improves its destination knowledge, publishes three affordable getaway ideas per departure airport each day, and helps travelers organize trips booked with external partners.

## Operating scope

| **Dimension**       | **Initial scope**                                    |
|---------------------|------------------------------------------------------|
| Departure airports  | 10, configurable                                     |
| Destination library | Up to 30 domestic destinations                       |
| Daily publication   | 3 per origin; up to 30 cards                         |
| Research            | 60–120 minutes daily on local Ubuntu Server          |
| Core trip           | 2–3 nights, 1–2 adults, one room                     |
| Commerce            | External checkout only; optional activities and cars |

## Principles

- Destination intelligence is shared across origins; route economics are evaluated independently.

- Pricing must be evidence-based, dated and licensed; no unsupported guarantees.

- Browsing and affiliate handoffs remain available without registration.

- Concourse C never collects travel payments or issues supplier reservations.

- Cloud production remains available even when the local worker is offline.

# 01 Destination intelligence

Maintain a configurable registry of cities, airport mappings, neighborhoods, time zones, seasonality, transportation needs and editorial priorities. Adding a destination creates a research backlog rather than a new application deployment.

| **Research domain**                    | **Refresh target**                            |
|----------------------------------------|-----------------------------------------------|
| Neighborhoods, transit, airport access | Monthly; sooner if changed                    |
| Hotels, restaurants, attractions       | Weekly; verify closures and hours             |
| Events and seasonal opportunities      | Daily                                         |
| Affiliate experiences                  | Daily or user-triggered, as licensed          |
| Live prices and availability           | User-triggered or contract-permitted schedule |

## Daily research cycle

- Select 3–5 destinations by freshness, gaps and upcoming demand. Fetch official tourism, venue and transit sources plus licensed catalogs.

- Extract structured facts with source URL, retrieval date, confidence, validity window and content rights. Deduplicate entities and flag conflicting claims.

- Use a local model for classification and synthesis; verify factual claims against sources. Do not generate prices, reviews or opening hours from model memory.

- Validate changes and queue material edits in Tower for review; publish approved revisions atomically. Keep prior approved content if a job fails.

Initial quality gate: each destination needs at least two suitable neighborhoods, practical arrival guidance, a curated set of dining and sightseeing ideas, and verified activity options before it enters rotation. Suggested counts are editorial targets, not mandatory affiliate inventory.

# 02 Daily curation & pricing

Ten origins and 30 destinations create at most 300 route pairs. Exclude same-city and impractical routes. Hotel research is reusable across origins when destination, dates, room occupancy and market conditions match.

## Selection pipeline

- Use permitted historical fare signals and editorial suitability to shortlist routes; avoid unauthorized background live searches.

- Rank candidates by estimated affordability, flight duration and schedule, seasonal relevance, content readiness and rotation diversity. Initial proposed weights: 40/25/15/10/10.

- Publish three distinct destinations per origin/local day with a versioned manifest. Keep the selection stable; refresh prices separately.

- If live data is missing, show a clearly labeled historical budget only when supported, otherwise show Check prices. Never fabricate a range.

## Pricing contract

Use matching dates, travelers, round-trip fare and one room for the entire stay. Include mandatory charges as required; distinguish optional baggage, activities and cars. Build ranges from eligible offers, not arbitrary markups. Revalidate on click where allowed. Show source, freshness and that prices may change. Supplier-backed locks only if separately contracted.

Illustrative load: 300 pairs × 4 date windows = 1,200 flight searches per sweep; 30 destinations × 4 windows = 120 hotel searches per sweep. These are planning upper bounds, not approved API calls. User-triggered searches, pagination, quotas and supplier restrictions determine actual load.

Pilot acceptance target: at least 90% of sampled handoffs have an eligible offer within the displayed range; 100% of displayed prices have provenance and correct dates/party size. Validate before making public accuracy claims.

# 03 My Trips & customer accounts

Accounts should turn discovery into a reusable trip organizer. Use Supabase Auth and row-level security; anonymous browsing remains the default. Offer registration at the moment a traveler saves a trip.

| **MVP**                                             | **Phase 2 / conditional**                       |
|-----------------------------------------------------|-------------------------------------------------|
| Preferred airports, saved destinations and trips    | Personalized daily suggestions and price alerts |
| Trip dates, party size, saved hotels and activities | Shared itineraries and companion permissions    |
| Manual reservations, notes and itinerary            | Confirmation email import and document upload   |
| Planned vs. recorded spending; calendar export      | Partner booking-event matching and updates      |

## Authentication and account policy

Supabase Auth is the sole customer identity provider. Firebase is hosting only. Launch with Google OAuth and email one-time codes; defer passwords, SMS, Apple sign-in and passkeys. Registration is optional and My Trips is free. Guests can browse, check prices and follow affiliate links; browser-local saved trips may be migrated after sign-in.

Travelers manage only their own records using PostgreSQL row-level security. Tower administrators require MFA and server-enforced roles. Research workers use a restricted machine identity, never a customer session or broad database service key. Cloud Run validates Supabase access tokens and checks ownership and permissions on protected requests.

Account data: auth.users, profiles, user_airports, saved_destinations, trips, trip_items, reservations, trip_expenses and notification_preferences. Affiliate clicks and transactions are restricted operational records, not public customer tables. Encrypt sensitive reservation references; provide account deletion and export.

Use Resend as the proposed custom SMTP/transactional email provider. Configure verified domain, SPF/DKIM, rate limits and approved OAuth redirect URLs. Keep marketing opt-in separate from registration; avoid logging tokens or confirmation codes. Test cross-account isolation, session expiry, sign-out and deletion.

## Reservation ingestion

Maintain separate states for saved, clicked, traveler-reported booked, partner-reported event and canceled. Commission status is a separate finance record. A partner transaction ID is not necessarily a traveler confirmation code. Never infer that a booking exists from a click.

Viator documents booking events and campaign references for Basic and Full affiliates \[1\]. Travelpayouts provides transaction, click, SubID and financial fields \[2\]. Use random per-click references only where permitted; match to a trip server-side and ask the user to confirm imported details. Do not expose finance data or personal information in tracking links.

For email forwarding, use a unique revocable trip alias, malware scanning, sender/content validation and user review. Extract only needed itinerary fields, encrypt reservation references, delete raw messages on a short documented schedule, and support deletion/export. No passport or payment card storage. Keep private trip data away from the research worker.

# 04 Experiences & transportation

Activities are optional, not part of the core flight-and-hotel estimate. Offer a small curated set by neighborhood, travel date, duration, interests and accessibility. Include free attractions and non-affiliate recommendations alongside paid experiences.

| **Partner**      | **Proposed role**                                                                    |
|------------------|--------------------------------------------------------------------------------------|
| Viator           | Primary activity catalog; Basic API then Full if approved; booking-event pilot \[1\] |
| Tiqets           | Attraction pricing and availability candidate                                        |
| GetYourGuide     | Complementary activity links; API later if eligible                                  |
| KAYAK Cars       | Live car search candidate \[3\]                                                      |
| Booking.com Cars | Search and redirect alternative \[4\]                                                |
| Discover Cars    | Standalone rental referral; profit-share terms \[5\]                                 |

## Transportation rules

Classify each destination as car generally unnecessary, optional, useful or strongly recommended. Show airport transit and transfer alternatives. Rental search needs pickup/drop-off location and time, driver age and applicable residency; disclose mandatory charges, deposit and optional coverage separately. Do not sell insurance directly.

Discover Cars advertises 70% of its rental profit, not the rental price, and a 365-day cookie window. Its direct terms restrict paid traffic \[5\]. Verify attribution, coverage, marketing channels and any data rights before launch.

## Commercial measurement

Track outbound clicks, eligible completed bookings, commission reversals and revenue per visitor by category. Do not rank destinations or activities solely by commission. Clearly disclose affiliate relationships near links.

# 05 Technical architecture & operations

A small headless Ubuntu Server performs scheduled research, analysis and trip assembly. Firebase Hosting serves the static web app; Cloud Run provides a lightweight request-driven API with minimum instances set to zero. Supabase is the production database and identity provider. Tower manages registry, sources, jobs and review queues.

## Worker design

- Use systemd timers and Python scripts. SQLite holds local working data and job state; compressed files hold permitted research archives. Ollama with a small quantized Qwen model is optional, subject to hardware benchmarks. Use approved search APIs and external AI only when needed.

- Keep job checkpoints, run IDs and retry state in SQLite; use bounded concurrency, backoff, idempotent publication and daily cost caps. Publish only operational summaries to the cloud.

- Use a restricted service identity for staging content; cloud validation controls publication. No broad production admin keys or private traveler records on the local worker.

- Record heartbeat, job duration, source errors and last successful publish. Alert on missed runs; retain last good manifest or fall back to evergreen guides without stale live prices.

- Monitor disk space, power recovery and backup health. No public inbound access to the Ubuntu worker. Use encrypted incremental backups to a flash drive plus a separate off-site copy; test restores. Back up production data separately.

## Deployment boundaries

Firebase Hosting: static Next.js/TypeScript export or equivalent static frontend; pre-render evergreen guides and fetch daily manifests dynamically. Public reads may use Supabase with restrictive RLS. Cloud Run: live pricing, affiliate redirects, protected operations, partner webhooks and restricted publication endpoints. Keep provider secrets server-side; cap instances and request rates.

Ubuntu: Python, SQLite, systemd, Git, SSH and optional Ollama; Restic is proposed for backups. No local PostgreSQL, Redis, Kubernetes, Docker or separate analytical engine required initially. Keep raw research, permitted historical data and drafts local; publish validated guides and manifests only. Customer data remains in the cloud.

Daily operation: research for 60–120 minutes, validate and deduplicate, analyze permitted route data, assemble next-day manifests, publish atomically before each origin’s local day boundary, then back up. Use UTC timestamps and origin time zones. If the worker is offline, retain evergreen guides and dated prior content; never present expired quotes as live.

## Hardware and cost

Planning targets: 2 CPU cores, 4 GB RAM and 64 GB storage minimum for automation; 4+ cores, 8 GB RAM and 128 GB preferred. Actual hardware is not yet specified. Local inference is optional; benchmark a small 1–4B quantized model before committing. Use encrypted flash-drive backups initially, with an independent off-site copy.

Core monthly planning estimate: Firebase \$0–5, Cloud Run \$0–5, Supabase \$0–25, electricity \$2–8, off-site backups \$0–2 (total \$2–45). Excludes domain, email, commercial data, AI APIs and marketing. These are estimates, not billing quotes.

## Core entities

origins, destinations, places, source_records, content_revisions, research_jobs, daily_manifests, provider_capabilities, permitted_price_observations, trips, trip_items, reservations, click_events, partner_events, commission_ledger. Separate public content, private user records and finance data; enforce access policies and retention by table.

Provider capability flags govern background search, caching, display, derived ranges, deep links and event reuse. Default to denied until approved. Store only fields and durations authorized by each contract.

# 06 Implementation roadmap

| **Stage**                | **Deliverable / exit condition**                                                                                       |
|--------------------------|------------------------------------------------------------------------------------------------------------------------|
| 0 — Access & legal       | Partner approvals, data rights matrix, counsel review; no public price claims before clearance.                        |
| 1 — Research foundation  | Registry, worker, source tracking, Tower review; 5 pilot destinations pass quality gate.                               |
| 2 — Discovery MVP        | 10 origins / up to 30 destinations; daily manifests, pricing adapters, affiliate redirects and mobile web.             |
| 3 — My Trips             | Auth, saved trips, manual reservations, itinerary, budget, calendar export; privacy and security tests.                |
| 4 — Ancillary commerce   | Viator/Tiqets activity catalog, rental car links/search, transport guidance.                                           |
| 5 — Booking intelligence | Viator event pilot, Travelpayouts reporting, opt-in confirmation forwarding; only after permission and matching tests. |

## Launch gates

- Daily jobs recover from failure without duplicate publishing; all origins have valid manifests or explicit fallback.

- Prices pass representative route/date/party tests; redirects preserve inputs and attribution.

- Legal review covers seller-of-travel, airfare and lodging advertising, disclosures, privacy and rental coverage referrals.

- Account isolation, deletion, secrets, backups and restore tests pass; no customer booking/payment functionality.

Track destination freshness, daily publish success, pricing coverage, handoff accuracy, save rate, return visits, activity attachment and net affiliate revenue. Expand only after the pilot demonstrates useful coverage and manageable costs.

# 07 Research backlog & sources

| **Priority** | **Question / evidence needed**                                                                                                            |
|--------------|-------------------------------------------------------------------------------------------------------------------------------------------|
| P0           | KAYAK: production fees, quotas, background discovery, derived ranges, cache rights, matching redirects.                                   |
| P0           | Expedia/Travelpayouts: package deep links, SubID rules, booking fields and customer-facing reuse.                                         |
| P0           | Counsel: travel-seller classification, pricing and privacy obligations.                                                                   |
| P1           | Viator: event payload, campaign token limits, itinerary reuse rights and cancellation semantics.                                          |
| P1           | Cars: KAYAK/Booking.com access; Discover Cars paid traffic and commission terms.                                                          |
| P1           | Research sources: licensing, maps/places data, image rights, API cost and local model benchmark.                                          |
| P2           | Email import: inbound provider, retention, extraction accuracy, abuse prevention and user consent.                                        |
| P0           | Ubuntu hardware benchmark; Firebase static deployment; Supabase Auth/RLS and restricted worker publishing; backup restore and cost tests. |
| P1           | Google OAuth setup, email OTP delivery, Resend SMTP, guest migration, account deletion/export and administrator MFA.                      |

## Official references for new findings

\[1\] Viator booking reporting guide: https://partnerresources.viator.com/travel-commerce/booking-reporting-guide/

\[2\] Travelpayouts booking statistics API: https://support.travelpayouts.com/hc/en-us/articles/360019864079

\[3\] KAYAK Cars API: https://affiliates.kayak.com/apis/cars

\[4\] Booking.com Cars: https://developers.booking.com/demand/docs/cars/overview

\[5\] Discover Cars: https://www.discovercars.com/affiliate-conditions

Other partner entry points: https://affiliates.kayak.com/apis ; https://creator.expediagroup.com/affiliates ; https://www.travelpayouts.com/ ; https://partner.getyourguide.com/ ; https://www.tiqets.com/partner-program/
