-- Local development seed only. Never run against production.
-- Spec 002: 3 origins, 5 destinations with neighborhoods, one published manifest.

insert into public.origins (iata, city, time_zone, enabled) values
  ('STL', 'St. Louis', 'America/Chicago', true),
  ('MCI', 'Kansas City', 'America/Chicago', true),
  ('ORD', 'Chicago', 'America/Chicago', true)
on conflict (iata) do nothing;

insert into public.destinations (slug, city, region, airports, time_zone, car_need, ready, editorial_priority) values
  ('denver', 'Denver', 'Mountain West', array['DEN'], 'America/Denver', 'optional', true, 10),
  ('nashville', 'Nashville', 'South', array['BNA'], 'America/Chicago', 'optional', true, 9),
  ('austin', 'Austin', 'South', array['AUS'], 'America/Chicago', 'useful', true, 8),
  ('minneapolis', 'Minneapolis', 'Midwest', array['MSP'], 'America/Chicago', 'unnecessary', true, 7),
  ('new-orleans', 'New Orleans', 'South', array['MSY'], 'America/Chicago', 'unnecessary', true, 6)
on conflict (slug) do nothing;

insert into public.neighborhoods (slug, destination, name, summary, recommended) values
  ('ri-no', 'denver', 'RiNo', 'Warehouses turned galleries and coffee shops northeast of downtown.', true),
  ('hi-lo', 'denver', 'Highland', 'Victorian streets and mountain views across the South Platte.', false),
  ('east-nashville', 'nashville', 'East Nashville', 'Porch bars, vinyl shops, and walkable blocks east of the river.', true),
  ('the-gulch', 'nashville', 'The Gulch', 'Compact dining strip between downtown and Music Row.', false),
  ('south-congress', 'austin', 'South Congress', 'Indie shops and breakfast tacos on the south bank.', true),
  ('east-austin', 'austin', 'East Austin', 'Murals, courtyards, and late kitchens east of I-35.', false),
  ('north-loop', 'minneapolis', 'North Loop', 'Warehouses, river trails, and dinner near Target Field.', true),
  ('uptown', 'minneapolis', 'Uptown', 'Lakeside paths and neighborhood cafes southwest of downtown.', false),
  ('french-quarter', 'new-orleans', 'French Quarter', 'Balconies, brass, and beignets in the historic core.', true),
  ('garden-district', 'new-orleans', 'Garden District', 'Streetcars, oak canopy, and mansions upriver from downtown.', false)
on conflict (destination, slug) do nothing;

-- One published daily board for STL (immutable once published).
insert into public.daily_manifests (origin, local_date, version, status, run_id, trips, published_at) values
  (
    'STL',
    current_date,
    1,
    'published',
    'seed-run-1',
    jsonb_build_array(
      jsonb_build_object(
        'slot', 1,
        'destination', 'denver',
        'destinationIata', 'DEN',
        'city', 'Denver',
        'neighborhood', 'ri-no',
        'neighborhoodName', 'RiNo',
        'nights', 2,
        'why', 'Gallery walks and mountain light a short hop west.'
      ),
      jsonb_build_object(
        'slot', 2,
        'destination', 'nashville',
        'destinationIata', 'BNA',
        'city', 'Nashville',
        'neighborhood', 'east-nashville',
        'neighborhoodName', 'East Nashville',
        'nights', 3,
        'why', 'Porch music and walkable evenings without a rental car.'
      ),
      jsonb_build_object(
        'slot', 3,
        'destination', 'new-orleans',
        'destinationIata', 'MSY',
        'city', 'New Orleans',
        'neighborhood', 'french-quarter',
        'neighborhoodName', 'French Quarter',
        'nights', 2,
        'why', 'Brass on the street and beignets before the flight home.'
      )
    ),
    now()
  )
on conflict (origin, local_date, version) do nothing;

-- Draft revision for RLS tests: tower_admin needs aal2 to read it.
insert into public.daily_manifests (origin, local_date, version, status, run_id, trips) values
  (
    'STL',
    current_date + 1,
    1,
    'draft',
    'seed-draft-1',
    jsonb_build_array(
      jsonb_build_object(
        'slot', 1,
        'destination', 'austin',
        'destinationIata', 'AUS',
        'city', 'Austin',
        'neighborhood', 'south-congress',
        'neighborhoodName', 'South Congress',
        'nights', 2,
        'why', 'Placeholder draft trip one for Tower review.'
      ),
      jsonb_build_object(
        'slot', 2,
        'destination', 'minneapolis',
        'destinationIata', 'MSP',
        'city', 'Minneapolis',
        'neighborhood', 'north-loop',
        'neighborhoodName', 'North Loop',
        'nights', 2,
        'why', 'Placeholder draft trip two for Tower review.'
      ),
      jsonb_build_object(
        'slot', 3,
        'destination', 'denver',
        'destinationIata', 'DEN',
        'city', 'Denver',
        'neighborhood', 'ri-no',
        'neighborhoodName', 'RiNo',
        'nights', 3,
        'why', 'Placeholder draft trip three for Tower review.'
      )
    )
  )
on conflict (origin, local_date, version) do nothing;
