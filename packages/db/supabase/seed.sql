-- Local development seed only. Never run against production.
insert into public.origins (iata, city, time_zone, enabled) values
  ('STL', 'St. Louis', 'America/Chicago', true),
  ('MCI', 'Kansas City', 'America/Chicago', true),
  ('ORD', 'Chicago', 'America/Chicago', true)
on conflict do nothing;
