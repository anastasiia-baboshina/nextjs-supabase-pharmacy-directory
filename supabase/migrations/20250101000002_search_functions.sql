-- Nearest-pharmacies search using PostGIS geography (distances in metres on the spheroid).
-- SECURITY INVOKER (the default) so RLS still applies to the caller.

create or replace function public.nearest_pharmacies(
  p_lat double precision,
  p_lng double precision,
  p_max_distance_m double precision default 10000,
  p_limit integer default 20
)
returns table (
  id uuid, ods_code text, slug text, name text,
  address_line1 text, address_line2 text, town text, county text, postcode text,
  phone text, area_slug text, latitude double precision, longitude double precision,
  distance_m double precision
)
language sql stable security invoker
set search_path = public, extensions
as $$
  select p.id, p.ods_code, p.slug, p.name,
         p.address_line1, p.address_line2, p.town, p.county, p.postcode,
         p.phone, p.area_slug, p.latitude, p.longitude,
         st_distance(p.location, st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography) as distance_m
  from public.pharmacies p
  where p.location is not null
    and st_dwithin(p.location, st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography, p_max_distance_m)
  order by p.location <-> st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography
  limit least(greatest(p_limit, 1), 50);
$$;

-- Areas with pharmacy counts (view runs with the caller's rights, so RLS applies).
create view public.pharmacy_areas with (security_invoker = true) as
  select area_slug, min(town) as town, count(*)::int as pharmacy_count
  from public.pharmacies
  where is_active and area_slug <> ''
  group by area_slug;

grant select on public.pharmacy_areas to anon, authenticated;
grant execute on function public.nearest_pharmacies(double precision, double precision, double precision, integer)
  to anon, authenticated;
