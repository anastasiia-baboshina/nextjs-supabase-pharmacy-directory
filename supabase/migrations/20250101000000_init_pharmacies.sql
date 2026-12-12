-- Pharmacy directory: core schema.
-- Safe to run on a fresh Supabase project (Postgres 15+). PostGIS lives in the
-- `extensions` schema on Supabase, so we reference it explicitly.

create extension if not exists postgis with schema extensions;

create table public.pharmacies (
  id             uuid primary key default gen_random_uuid(),
  ods_code       text not null unique,            -- NHS ODS code, our natural key for upserts
  slug           text not null unique,            -- URL slug, e.g. "galexa-pharmacy-fa019"
  name           text not null,
  address_line1  text not null default '',
  address_line2  text not null default '',
  town           text not null default '',
  county         text not null default '',
  postcode       text not null,                   -- normalised, e.g. "NG15 7DR"
  phone          text,
  area_slug      text not null,                   -- slug of the town, used for "listing by area"
  latitude       double precision,
  longitude      double precision,
  location       extensions.geography(Point, 4326)
                 generated always as (
                   case when latitude is not null and longitude is not null
                        then extensions.st_setsrid(extensions.st_makepoint(longitude, latitude), 4326)::extensions.geography
                   end
                 ) stored,
  is_active      boolean not null default true,   -- false = not present in the latest NHS file
  source_changed date,                            -- LastChangeDate from the NHS record
  last_seen_at   timestamptz not null default now(),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index pharmacies_location_gix on public.pharmacies using gist (location);
create index pharmacies_area_idx     on public.pharmacies (area_slug) where is_active;
create index pharmacies_postcode_idx on public.pharmacies (postcode);

create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger pharmacies_set_updated_at
  before update on public.pharmacies
  for each row execute function public.set_updated_at();

-- Bookkeeping for the monthly refresh (service role only, no public policy).
create table public.import_runs (
  id          bigint generated always as identity primary key,
  started_at  timestamptz not null default now(),
  finished_at timestamptz,
  source      text not null,
  rows_read   integer not null default 0,
  rows_upserted integer not null default 0,
  rows_rejected integer not null default 0,
  rows_deactivated integer not null default 0
);
