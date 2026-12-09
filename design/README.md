# Design

- **Design System** (tokens, components, brand rules): https://claude.ai/artifact/HvzqLmkKcReofaprdd5voZ — generated from `packages/ui`. Code is the source of truth: change `packages/ui`, then republish.
- **Screens** (clickable canvas): https://claude.ai/artifact/Q8ZPdMiasovDEwBD6sTVGc — private to Patrick unless shared.
- **In this repo:** `design/screens/*.dc.html` are the exact artboard sources. Read them as specs: the markup gives section order and copy, each `<x-import component-from-global-scope="ConcourseC.X" …>` is a `@concourse/ui` component with those props, and `renderVals()` holds the sample data.

| Screen file | What | Specs |
|---|---|---|
| Main.dc.html | 01 Set your departure (first visit) | 004, 022 |
| Today.dc.html | 02 Today's three (mobile) | 022 |
| TripDetail.dc.html | 03 Trip detail | 023 |
| Handoff.dc.html | 04 Partner handoff sheet | 023, 025 |
| SignIn.dc.html | 05 Save → sign in (Google / email code) | 030 |
| MyTrips.dc.html | 06 My Trips | 031 |
| TripPlan.dc.html | 07 Trip plan, itinerary, budget | 031, 032 |
| DesktopToday.dc.html | 08 Today's three, desktop | 022 |
| TowerRotation.dc.html | 09 Tower daily rotation | 021, 027 |
| TowerReview.dc.html | 10 Tower research review | 013 |

Theme: light is the default; every screen also works in dark (`data-theme="dark"`). Sample prices and places in the screens are illustrative, not data.

## Voice

Short, warm, plain; a well-travelled friend at the gate. Sentence case; uppercase only for `label` eyebrows (GATE C1). No superlatives, urgency or emoji. Name gates C1/C2/C3, never "#1 pick". Disclose commission in one plain sentence near partner links.
