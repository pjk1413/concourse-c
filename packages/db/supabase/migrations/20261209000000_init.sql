-- Concourse C initial schema.
-- Three zones, kept apart (docs/design-docs/data-zones.md):
--   1. public content   : readable by anyone, written only by the API (service role) after Tower approval.
--   2. private traveler : each row belongs to one auth.users id; RLS limits it to that user.
--   3. operations       : clicks, partner events, money, research jobs. No anon/authenticated access at all.
-- RULE (enforced by tools/structure/check.mjs): every table enables row level security.

create extension if not exists pgcrypto;

-- ───────────────────────────── helpers ─────────────────────────────
create or replace function public.is_tower_admin() returns boolean
language sql stable as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'tower_admin', false)
     and coalesce((auth.jwt() ->> 'aal') = 'aal2', false)   -- MFA required for Tower
$$;

-- ───────────────────────────── 1. public content ─────────────────────────────
create table public.origins (
  iata text primary key check (iata ~ '^[A-Z]{3}$'),
  city text not null,
  time_zone text not null,
  enabled boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.origins enable row level security;
create policy origins_read on public.origins for select using (enabled or public.is_tower_admin());

create table public.destinations (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  city text not null,
  region text not null,
  airports text[] not null check (array_length(airports, 1) >= 1),
  time_zone text not null,
  car_need text not null check (car_need in ('unnecessary','optional','useful','strongly_recommended')),
  ready boolean not null default false,
  editorial_priority int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.destinations enable row level security;
create policy destinations_read on public.destinations for select using (ready or public.is_tower_admin());

create table public.neighborhoods (
  slug text not null,
  destination text not null references public.destinations(slug) on delete cascade,
  name text not null,
  summary text not null check (char_length(summary) <= 280),
  recommended boolean not null default false,
  primary key (destination, slug)
);
alter table public.neighborhoods enable row level security;
create policy neighborhoods_read on public.neighborhoods for select using (true);

create table public.places (
  id uuid primary key default gen_random_uuid(),
  destination text not null references public.destinations(slug) on delete cascade,
  neighborhood text,
  kind text not null check (kind in ('restaurant','sight','activity','transit','event')),
  name text not null,
  summary text not null,
  is_free boolean not null default false,
  valid_until date,
  source_record_id uuid,
  updated_at timestamptz not null default now()
);
alter table public.places enable row level security;
create policy places_read on public.places for select using (valid_until is null or valid_until >= current_date);

-- Daily manifests: immutable once published. (origin, local_date, version) unique; one published per (origin, local_date).
create table public.daily_manifests (
  origin text not null references public.origins(iata),
  local_date date not null,
  version int not null check (version > 0),
  status text not null check (status in ('draft','approved','published','superseded')),
  run_id text not null,
  trips jsonb not null,          -- validated against @concourse/contracts DailyManifest by the API before insert
  published_at timestamptz,
  approved_by uuid,
  primary key (origin, local_date, version)
);
create unique index daily_manifests_one_published on public.daily_manifests (origin, local_date) where status = 'published';
alter table public.daily_manifests enable row level security;
create policy manifests_read on public.daily_manifests for select using (status = 'published' or public.is_tower_admin());

-- ───────────────────────────── 2. private traveler ─────────────────────────────
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  theme text not null default 'light' check (theme in ('light','dark')),
  marketing_opt_in boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy profiles_own on public.profiles for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.user_airports (
  user_id uuid not null references auth.users(id) on delete cascade,
  iata text not null references public.origins(iata),
  is_home boolean not null default false,
  primary key (user_id, iata)
);
alter table public.user_airports enable row level security;
create policy user_airports_own on public.user_airports for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.saved_destinations (
  user_id uuid not null references auth.users(id) on delete cascade,
  destination text not null references public.destinations(slug),
  origin text references public.origins(iata),
  saved_at timestamptz not null default now(),
  primary key (user_id, destination)
);
alter table public.saved_destinations enable row level security;
create policy saved_destinations_own on public.saved_destinations for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  destination text not null references public.destinations(slug),
  origin text references public.origins(iata),
  start_date date not null,
  end_date date not null check (end_date > start_date),
  party_size int not null check (party_size in (1, 2)),
  neighborhood text,
  notes text,
  created_at timestamptz not null default now()
);
alter table public.trips enable row level security;
create policy trips_own on public.trips for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Status is never inferred from a click: 'booked' is traveler-reported, 'partner_confirmed' comes from partner events.
create table public.trip_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('flight','hotel','activity','car','meal','note')),
  title text not null,
  starts_at timestamptz,
  status text not null default 'saved' check (status in ('saved','clicked','booked','partner_confirmed','canceled')),
  planned_usd int check (planned_usd >= 0),
  created_at timestamptz not null default now()
);
alter table public.trip_items enable row level security;
create policy trip_items_own on public.trip_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  trip_item_id uuid not null references public.trip_items(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  provider_name text not null,
  confirmation_ref_enc bytea,     -- encrypted by the API (spec 033); never stored in plain text
  recorded_usd int check (recorded_usd >= 0),
  created_at timestamptz not null default now()
);
alter table public.reservations enable row level security;
create policy reservations_own on public.reservations for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.trip_expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  amount_usd int not null check (amount_usd >= 0),
  spent_on date
);
alter table public.trip_expenses enable row level security;
create policy trip_expenses_own on public.trip_expenses for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_board_email boolean not null default false,
  origin text references public.origins(iata)
);
alter table public.notification_preferences enable row level security;
create policy notification_preferences_own on public.notification_preferences for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ───────────────────────────── 3. operations (no client access) ─────────────────────────────
create schema if not exists ops;

create table ops.provider_capabilities (
  provider text primary key,                -- e.g. 'travelpayouts.flights'
  background_search boolean not null default false,
  cache_hours int not null default 0,
  display_price boolean not null default false,
  derived_ranges boolean not null default false,
  deep_links boolean not null default false,
  event_reuse boolean not null default false,
  approved_by text,                          -- who confirmed the contract allows it
  approved_at timestamptz,
  notes text
);
alter table ops.provider_capabilities enable row level security;  -- default deny: every capability false until approved

create table ops.partner_links (
  id text primary key,
  destination text not null references public.destinations(slug),
  partner text not null,
  kind text not null check (kind in ('flights','hotel','package','activity','car')),
  target_template text not null,             -- never exposed to clients; /out/:id resolves it server-side
  allowed_host text not null,
  status text not null default 'active' check (status in ('active','disabled','broken')),
  checked_at timestamptz
);
alter table ops.partner_links enable row level security;

create table ops.permitted_price_observations (
  id bigserial primary key,
  provider text not null references ops.provider_capabilities(provider),
  origin text not null, destination text not null,
  depart_on date not null, return_on date not null,
  party_size int not null,
  kind text not null check (kind in ('flight','hotel','total')),
  amount_usd int not null,
  observed_at timestamptz not null,
  expires_at timestamptz not null
);
alter table ops.permitted_price_observations enable row level security;

create table ops.click_events (
  event_id uuid primary key,
  link_id text not null references ops.partner_links(id),
  source_page text not null,
  at timestamptz not null default now(),
  anonymous_key text not null,
  sub_id text
);
alter table ops.click_events enable row level security;

create table ops.partner_events (
  id bigserial primary key,
  partner text not null,
  external_ref text not null,
  sub_id text,
  event_type text not null,
  payload jsonb not null,
  received_at timestamptz not null default now(),
  unique (partner, external_ref, event_type)
);
alter table ops.partner_events enable row level security;

create table ops.commission_ledger (
  id bigserial primary key,
  partner text not null,
  external_ref text not null,
  amount_usd numeric(10,2) not null,
  status text not null check (status in ('pending','confirmed','reversed','paid')),
  report_date date not null,
  unique (partner, external_ref, status)
);
alter table ops.commission_ledger enable row level security;

create table ops.source_records (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  retrieved_at timestamptz not null,
  content_rights text not null check (content_rights in ('facts_only','licensed','public_domain','partner')),
  sha256 text not null
);
alter table ops.source_records enable row level security;

create table ops.content_revisions (
  id uuid primary key default gen_random_uuid(),
  entity text not null,                     -- 'neighborhood' | 'place' | 'destination' | ...
  entity_key text not null,
  before jsonb,
  after jsonb not null,
  source_record_id uuid references ops.source_records(id),
  confidence numeric(3,2) not null check (confidence between 0 and 1),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  run_id text not null,
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table ops.content_revisions enable row level security;

create table ops.worker_heartbeats (
  worker text primary key,
  last_seen_at timestamptz not null,
  last_run_id text,
  last_publish_at timestamptz,
  summary jsonb
);
alter table ops.worker_heartbeats enable row level security;

revoke all on schema ops from anon, authenticated;
