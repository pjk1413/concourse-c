# Data zones

| Zone | Where | Who reads | Who writes |
|---|---|---|---|
| Public content | `public.origins`, `destinations`, `neighborhoods`, `places`, `daily_manifests` (published) | anyone (RLS: published/enabled/ready only) | API service role, after Tower approval |
| Private traveler | `public.profiles`, `user_airports`, `saved_destinations`, `trips`, `trip_items`, `reservations`, `trip_expenses`, `notification_preferences` | the owning user (RLS `user_id = auth.uid()`) | the owning user, via API |
| Operations | `ops.*` (capabilities, partner links, price observations, clicks, partner events, commissions, sources, revisions, heartbeats) | API service role only; Tower via `/admin` endpoints | API only |
| Local research | worker SQLite + archives on the Ubuntu server | worker | worker |

Rules: the worker never holds a database credential and never sees traveler rows; it publishes through `POST /internal/publish`. Reservation confirmation references are encrypted (spec 033). Click events hold a rotating anonymous key, never a user id or email. Retention per table is set in spec 033.
