**TECHNICAL ARCHITECTURE / MVP**

Concourse C

Affiliate-first travel discovery platform · Implementation blueprint

**DECEMBER 2026 / V1.1 / WEB-FIRST**

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>IMPLEMENTATION PRINCIPLE</strong></p>
<p>Curate three compelling trips, preserve the daily selection, publish honest price guidance, and send travelers to approved booking partners. No reservation creation, payment collection, or itinerary fulfillment in Concourse C.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

# 1. Decisions and boundaries

## In scope for the web MVP

**•** Mobile-responsive origin/date/party selector; exactly three curated cards per origin and day.

**•** Trip detail pages with destination, neighborhood, travel rationale, trip budget/price provenance and booking links.

**•** Configurable affiliate outbound links, outbound event logging and partner-report reconciliation.

**•** Tower admin for origin availability, destination catalog, rotation approvals, link testing and error visibility.

**•** Daily rotation job, selected price/offer refresh, cache, health checks and basic privacy-aware analytics.

## Explicitly out of scope

**•** Stripe, card collection, supplier wallet or prepaid balances, refunds, merchant-of-record operations.

**•** Duffel/LiteAPI order placement, booking state machine, ticketing, vouchers, changes or travel support.

**•** Native iOS/Android apps, app-store submissions, and mobile release pipelines; logged-in profiles and complex recommendation AI.

**•** High-density display ads, unmarked sponsored rankings, and aggressive popups or interstitials.

**•** Unverified real-time price claims or a combined one-click package checkout without partner confirmation.

# 2. Proposed technology stack

| **Layer**            | **Default choice**                        | **Rationale / boundary**                                                         |
|----------------------|-------------------------------------------|----------------------------------------------------------------------------------|
| **Web front end**    | Next.js + TypeScript, responsive design   | Mobile-first SSR origin pages, quick sharing; PWA manifest possible later.       |
| **API / hosting**    | Cloud Run (same deployed web app for MVP) | Scale-to-zero, server-side affiliate redirects and API endpoints.                |
| **Database**         | Supabase Postgres                         | Keep structured origins, trips, rotation history, links and analytics.           |
| **Scheduled jobs**   | Cloud Scheduler + Cloud Run Jobs          | Run rotation, link QA, content refresh and reporting within bounded quotas.      |
| **Tower admin**      | Protected route in the same web app       | Review three choices; publish/replace; audit changes.                            |
| **Email (optional)** | Resend                                    | Opt-in digest and operational alerts only; not a launch dependency.              |
| **PWA (optional)**   | Manifest + service worker + web push      | Only after repeat usage; iOS web push requires an installed home-screen web app. |
| **AI (optional)**    | Claude API, editorial assist only         | Generate candidate copy, never invent supplier prices or invent bookings.        |
| **Observability**    | Structured Cloud Logging + error tracking | Job failures, link errors, supplier outages, costs and click counts.             |

The original plan specified Cloud Run, Supabase, Resend, Claude, Tower, Duffel and LiteAPI. Only the first five remain plausible MVP components. Any future provider feed must be independently approved and contracted; Expedia Creator affiliate tools are not the same as Expedia Rapid API access.

# 3. System architecture

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>Visitor (mobile / desktop) → Next.js web app (Cloud Run)</p>
<p>│ │</p>
<p>├─ GET trip selections ├─ Read published rotation + quote snapshots (Supabase)</p>
<p>└─ Click “Book” └─ /out/:id → record click → 302 to approved partner</p>
<p>Cloud Scheduler → Cloud Run Jobs → source adapters → candidate pool / quotes</p>
<p>│</p>
<p>Tower admin approval</p>
<p>↓</p>
<p>published daily rotation</p>
<p>Partner reports / exports → reconciliation job → paid commission dashboard</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## Primary request flows

**•** Discovery: visitor selects origin, dates and party size → API looks up that origin’s published daily trio → returns cards with quote labels and partner link state.

**•** Outbound: button posts or navigates to a server-controlled link ID → validates active approved destination → logs event without sensitive personal data → issues 302 redirect.

**•** Curation: job suggests candidates → scores and filters them → Tower operator reviews → publish an immutable trio for each origin-local calendar date.

**•** Revenue: import partner-reported bookings/commission status where exports or APIs are allowed; match subID/link IDs only when available.

# 4. Data model

| **Entity / table**    | **Important fields**                                                              | **Purpose**                                                |
|-----------------------|-----------------------------------------------------------------------------------|------------------------------------------------------------|
| **origins**           | id, iata_code, city, time_zone, enabled                                           | Which airports are active and when their day changes.      |
| **destinations**      | id, city, airport_code, region, approved, editorial_tags                          | Candidate destination library and usable metadata.         |
| **trip_templates**    | id, destination_id, area_id, nights, content, status                              | Curated reusable story; no pricing assumptions.            |
| **daily_rotations**   | origin_id, local_date, slot(1..3), trip_template_id, version, status              | Frozen trio; unique (origin, date, slot).                  |
| **quote_snapshots**   | trip_id, party, dates, amount, currency, includes, source, checked_at, expires_at | Allowed price evidence; distinguish live and illustrative. |
| **partner_links**     | id, trip_id, partner, product, deeplink, status, checked_at, sub_id               | Validated affiliate destinations, not supplier orders.     |
| **outbound_events**   | event_id, trip_id, partner_link_id, source_page, timestamp, anonymous_key         | Clicks and operational diagnostics; minimize data.         |
| **commission_events** | partner, external_ref, sub_id, amount, status, report_date                        | Realized revenue and reversals from partner exports.       |
| **job_runs / edits**  | job, started_at, completed_at, outcome, editor, change_summary                    | Auditing and recovery.                                     |

Never create a “booking” record based only on an outbound click. A conversion record exists only when a partner reports it; do not store customer payment or itinerary details.

# 5. API surface and contracts

| **Route**                 | **Request / response**                                    | **Notes**                                                     |
|---------------------------|-----------------------------------------------------------|---------------------------------------------------------------|
| **GET /api/origins**      | Returns enabled origin airports                           | Cache publicly; no login.                                     |
| **GET /api/trips**        | origin, start_date, end_date, adults → 3 daily trip cards | Validate inputs; return price evidence and status per card.   |
| **GET /api/trips/:slug**  | Destination content, area, guidance and links             | SSR for share and crawl; no invented availability.            |
| **GET /out/:linkId**      | 302 redirect to whitelisted partner URL                   | Log click; allowlisted destination host and permitted params. |
| **POST /admin/rotations** | Draft/publish trio for origin + local_date                | Admin auth, optimistic locking, audit log.                    |
| **POST /jobs/rotate**     | Idempotent origin/date rotation batch                     | Authenticated scheduler or private service route.             |
| **POST /jobs/reconcile**  | Ingest partner conversion data if permitted               | Duplicate resistant by partner + external ref.                |

## Suggested GET /api/trips response shape

> { "origin": "STL", "local_date": "2026-12-09",
>
> "trips": \[{ "slot": 1, "destination": "example-city",
>
> "price": {"type": "estimate", "total_usd": null,
>
> "label": "Check live price", "checked_at": null},
>
> "links": \[{"id":"link_123", "kind":"flight_search"},
>
> {"id":"link_124", "kind":"hotel_search"}\] }\]}

Example identifiers and destination are placeholders. APIs should not emit unverified numeric fares, unapproved partner URLs, or private provider credentials.

# 6. Daily selection and editorial pipeline

## Rotation algorithm

The original concept depends on a stable daily set, so destination selection is separate from dynamic dates and prices. Determine the origin-local date from origins.time_zone. Retrieve approved destinations and templates; exclude origin city, ineligible routes, duplicates, poor or stale editorial content, and missing working partner paths. Score eligible candidates using relevance, novelty, likely travel feasibility, geographic diversity and price-band diversity. Select three distinct destinations and persist them as the day’s immutable trio.

**•** Idempotency key: (origin_id, local_date). A retried scheduled job must not silently replace a published trio.

**•** Diversity guardrails: different cities, different trip appeal, and avoid the identical trio on consecutive days where feasible.

**•** Fallback: if fewer than three verified choices remain, serve the last approved content with a fresh-date disclaimer or temporarily disable that origin rather than fabricate new trips.

**•** Tower override: authorized operator can replace a slot; new version is audited and approved before publication.

## Content collection

Start with a hand-reviewed catalog of 10–15 destinations, recommendations for neighborhoods, suitable 2–3-night stays, and seasonal considerations. Use authorized public tourism information, licensed media and partner-provided content subject to usage terms. Separate factual destination guidance from offers; AI can draft editorial descriptions, but facts must be checked and prices must always come from an allowed price source.

## Price freshness and display

| **Data condition**                            | **UI rule**                                                                                            |
|-----------------------------------------------|--------------------------------------------------------------------------------------------------------|
| **Approved live quote; TTL active**           | Show “Estimated total” + exact inclusion description + “checked \[time\]”.                             |
| **Authorized price source but quote expired** | Revalidate or downgrade to budget range / “Check live price”.                                          |
| **No permitted supplier quote available**     | Show non-numeric trip idea or clearly illustrative budget band; never imply live quote.                |
| **Separate flight + hotel partners**          | Show each booking route and a non-guaranteed combined estimate only if components share dates / party. |
| **Airfare displayed numerically**             | Include applicable mandatory taxes/fees and surcharges as required; do not hide mandatory costs.       |

# 7. Affiliate integrations and click handling

## Provider-neutral interface

Define an AffiliateProvider adapter with explicit capabilities: supports_link_generation, supports_dates, supports_hotel_id, supports_package_checkout, supports_sub_id, provides_prices, provides_conversion_report. Do not claim a capability until an actual account, contract and test confirm it.

| **Capability**                              | **Launch expectation**                                                  |
|---------------------------------------------|-------------------------------------------------------------------------|
| **Standard affiliate deep links / widgets** | Required. Verify parameter carry-through, user landing and attribution. |
| **True package single checkout**            | Optional; show only if the active partner supports and approves it.     |
| **Separate flight / hotel searches**        | Required fallback with clear “book separately” language.                |
| **Live rates / supplier inventory**         | Optional later; not implied by Creator/affiliate membership.            |
| **Commission reporting**                    | Manually import CSV first; automate only after verified access.         |

## Redirect security and attribution

**•** Do not accept arbitrary target URLs from public inputs. Resolve /out/:linkId to a preapproved partner_links row with allowlisted hostname and permitted HTTPS scheme.

**•** Use opaque click IDs and only program-permitted subIDs. Avoid passing email, identity, precise location or personal information to partners as tracking parameters.

**•** Check landing page context and URL encoding in integration tests; some supplier links strip parameters or ignore dates.

**•** Report funnel metrics separately: outbound clicks → reported referred transactions → completed qualifying transactions → realized commission.

# 8. Platform and low-distraction monetization

## Web-first / PWA decision

Ship a fast responsive website, not a mobile store app. Support sharing to messaging, social previews, saveable trip URLs and email digests from the start. Later, add a web app manifest, icons and a service worker for optional home-screen installation. Offer web push only where supported and after user-initiated permission; on iOS this requires an installed Home Screen web app. Native apps are outside the funded MVP and require a separate product case.

## Advertising and sponsorship design

| **Surface**                      | **Policy / implementation**                                                                         |
|----------------------------------|-----------------------------------------------------------------------------------------------------|
| **Three-card daily deck**        | No display ads inside cards and no hidden paid ranking in the three selections.                     |
| **Destination details**          | Optionally one labeled contextual ad after editorial content; never obscure booking options.        |
| **Travel extras**                | Keep ancillary affiliate CTAs in a distinct “Helpful extras” module with disclosures.               |
| **Newsletter / editorial guide** | Optional sponsored slot explicitly labeled Sponsored or Advertisement.                              |
| **Feature controls**             | ad_placements table or config flags with active dates, sponsor, label and destination; default off. |

Ad network integration is a later experiment: lazy-load only after consent conditions are met where required, avoid invasive third-party scripts, set performance budgets, and measure per-placement revenue against booking outbound CTR. Use separate metrics for affiliate revenue, ad RPM, sponsorship revenue, and total earnings per 1,000 sessions. Never design ads to resemble organic trip cards.

# 9. Scheduling, operations and reliability

| **Job**                       | **Suggested cadence**                               | **Failure policy**                                                    |
|-------------------------------|-----------------------------------------------------|-----------------------------------------------------------------------|
| **candidate refresh**         | Daily or manually during pilot                      | Preserve existing published choices; alert if candidates dry up.      |
| **daily rotation**            | Once per origin-local day                           | Idempotent, versioned, alert on fewer than three valid slots.         |
| **link validation**           | At publish, then daily                              | Disable broken link; surface alternate provider CTA.                  |
| **price check**               | Only per approved provider rules and allowed volume | Expire stale values, fall back to price-neutral content.              |
| **commission reconciliation** | Weekly via report/CSV, then automate                | No double counting; mark pending/confirmed/reversed.                  |
| **housekeeping**              | Daily                                               | Delete transient logs per retention schedule; keep aggregate metrics. |

## Monitoring and runbooks

**•** Alert when any origin publishes fewer than three trips, an outbound link fails, a job exceeds its budget, or a provider reports errors above threshold.

**•** Include circuit breakers, backoff, request caps, retries with idempotency, and safe stale-content behavior.

**•** Tower should show last successful rotation, current trio, link QA state, quote freshness, pending editorial review, recent clicks and reconciled commissions.

**•** Keep monthly provider usage, email and AI budgets visible; manual editorial override should always be possible.

# 10. Compliance, privacy and security requirements

**•** Prominently disclose affiliate relationships close to booking recommendations. Do not bury disclosure in the footer.

**•** Obtain specialized counsel on seller-of-travel definitions and travel advertising where referrals and paid promotions are made. Do not use legacy excluded-state logic without review.

**•** When displaying airfares, include mandatory applicable taxes and charges; ensure labels are truthful and consistent with the price source.

**•** Never imply that Concourse C has secured a booking. Tell users the partner sets final price and handles checkout, changes and refunds.

**•** No account is needed for browsing; email sign-up is double opt-in/permission-based where appropriate; store minimal analytics and retention-limited technical logs.

**•** Any paid placement must say Ad or Sponsored near the content; affiliate links require clear material-connection disclosure. Implement consent controls if relevant to the chosen ad stack and jurisdictions.

**•** Admin protected by authentication with MFA where supported; fine-grained role checks; server-side credentials; encrypted transit; restricted database roles and secrets.

**•** Trip images and third-party descriptions must have usage rights. Provider data must be fetched and cached only within licensing and robots / API terms.

# 11. Test plan and definition of done

| **Test / criterion**     | **Acceptance signal**                                                                              |
|--------------------------|----------------------------------------------------------------------------------------------------|
| **Rotation invariants**  | Every enabled origin-date shows exactly three distinct published slots; reruns do not change them. |
| **User inputs**          | Valid origin/dates/adults produce three results; bad combinations get clear errors, no crash.      |
| **Affiliate links**      | 100% of active outbound CTAs land on correct provider context in test matrix.                      |
| **Pricing**              | Every shown number has allowed source, mandatory component basis and freshness label.              |
| **Partner transparency** | Disclosures visible near CTAs; wording distinguishes estimated trip from booking.                  |
| **Ad labeling**          | Sponsored modules are distinctly labeled and never indistinguishable from trip picks.              |
| **Mobile web**           | No horizontal overflow, accessible buttons/forms, strong performance on slower devices.            |
| **No payment exposure**  | No card fields, booking orders, supplier balances or payment collection endpoints.                 |
| **Ops recovery**         | Failed jobs alert; previous selections remain safe; Tower can replace an invalid trip.             |
| **Analytics**            | Click events counted once where possible; conversion labels never infer bookings from clicks.      |

# 12. Implementation sequence

| **Sprint / gate**        | **Deliverables**                                                        | **Exit requirement**                                                   |
|--------------------------|-------------------------------------------------------------------------|------------------------------------------------------------------------|
| **Gate 0: feasibility**  | Partner onboarding; legal scope; working tracked hotel and flight links | Affiliate destination and reporting expectations confirmed.            |
| **Sprint 1: foundation** | Next.js shell, origin selector, Supabase schema, Tower roles            | Demo three curated cards from seeded data.                             |
| **Sprint 2: curation**   | Rotation job, manual override, editorial metadata, city guide cards     | Stable daily trio and audited publication.                             |
| **Sprint 3: conversion** | Trip details, redirect endpoint, disclosure, link QA, click analytics   | External checkout path works on mobile.                                |
| **Sprint 4: resilience** | Cache, stale-quote policy, alerting, report import, privacy pages       | Runnable checklist / basic monitoring in place.                        |
| **Pilot: learn**         | Launch 2–3 origins; 30–60 days of click and partner reporting           | Evidence of relevant click-through and eventual real paid commissions. |

## Decisions before production

**•** Primary and backup affiliate providers approved; exact link and rate products permitted; attribution details tested.

**•** Price source method selected; expected supplier terms, required disclaimers, expiration rules recorded.

**•** Origin airports, destination quality rubric, and Tower publishing responsibilities finalized.

**•** Privacy/affiliate language and legal jurisdiction reviewed for the public site.

**•** Source images, attribution and API/caching rights confirmed; operations budget cap configured.

**•** Ad tech remains off by default; if activated, consent / privacy review, speed budgets and disclosure tests must pass.

# 13. Source-of-truth and reference material

Adapted from the original Concourse C one-page plan (December 9, 2026). It retains three daily airport choices, departure-board branding, Tower, Cloud Run and Supabase. It replaces the original booking/payment system with external partner links, affiliate reporting and explicit estimated pricing.

## Sources and implementation references

• [<u>Expedia Creator Program</u>](https://partner.expediagroup.com/en-us/solutions/build-your-travel-experience/travel-creator-program) \| [<u>Commission schedule</u>](https://creator.expediagroup.com/commission-terms?locale=en_US)

• [<u>Travelpayouts affiliate overview</u>](https://support.travelpayouts.com/hc/en-us/articles/203955593-What-is-Travelpayouts-and-how-it-works) \| [<u>Link API requirements</u>](https://support.travelpayouts.com/hc/en-us/articles/25289759198226-API-for-Travelpayouts-partner-links)

• [<u>Expedia Rapid access</u>](https://developers.expediagroup.com/rapid/setup) \| [<u>FTC affiliate guidance</u>](https://consumer.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking)

• [<u>DOT airfare requirements</u>](https://www.transportation.gov/individuals/aviation-consumer-protection/buying-ticket) \| [<u>California/Florida travel-seller programs</u>](https://www.fdacs.gov/Business-Services/Sellers-of-Travel)

• [<u>AdSense RPM definition</u>](https://support.google.com/adsense/answer/190515/revenue-per-thousand-impressions-rpm) \| [<u>AdSense program policies</u>](https://support.google.com/adsense/answer/48182)

• [<u>FTC native-ad labeling</u>](https://www.ftc.gov/business-guidance/resources/native-advertising-guide-businesses) \| [<u>Apple App Store minimum functionality</u>](https://developer.apple.com/app-store/review/guidelines/)

• [<u>Apple web app push</u>](https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers) \| [<u>Google thin affiliate content policy</u>](https://developers.google.com/search/docs/essentials/spam-policies)
