-- Opening hours (OpenStreetMap `opening_hours` syntax) for the branches we could match.
-- NHS ODS has no opening hours, so they come from OpenStreetMap (ODbL) via scripts/enrich-hours.ts.

alter table public.pharmacies
  add column opening_hours text,
  add column opening_hours_source text,
  add column opening_hours_updated_at timestamptz;

create index pharmacies_with_hours_idx on public.pharmacies (id) where opening_hours is not null and is_active;

-- Return type and arguments change, so the function must be dropped and recreated.
drop function public.nearest_pharmacies(double precision, double precision, double precision, integer);

create function public.nearest_pharmacies(
  p_lat double precision,
  p_lng double precision,
  p_max_distance_m double precision default 10000,
  p_limit integer default 20,
  p_only_with_hours boolean default false
)
returns table (
  id uuid, ods_code text, slug text, name text,
  address_line1 text, address_line2 text, town text, county text, postcode text,
  phone text, area_slug text, latitude double precision, longitude double precision,
  opening_hours text, distance_m double precision
)
language sql stable security invoker
set search_path = public, extensions
as $$
  select p.id, p.ods_code, p.slug, p.name,
         p.address_line1, p.address_line2, p.town, p.county, p.postcode,
         p.phone, p.area_slug, p.latitude, p.longitude, p.opening_hours,
         st_distance(p.location, st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography) as distance_m
  from public.pharmacies p
  where p.location is not null
    and (not p_only_with_hours or p.opening_hours is not null)
    and st_dwithin(p.location, st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography, p_max_distance_m)
  order by p.location <-> st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography
  limit least(greatest(p_limit, 1), 50);
$$;

grant execute on function public.nearest_pharmacies(double precision, double precision, double precision, integer, boolean)
  to anon, authenticated;
