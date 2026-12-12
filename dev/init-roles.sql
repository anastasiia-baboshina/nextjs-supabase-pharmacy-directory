-- Recreates the roles that exist on a hosted Supabase project, so the migrations run unchanged.
create schema if not exists extensions;
create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;
create role authenticator login noinherit password 'authenticator';
grant anon, authenticated, service_role to authenticator;
grant usage on schema public to anon, authenticated, service_role;
grant usage on schema extensions to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
-- The postgis image installs PostGIS into `public`; hosted Supabase uses the `extensions` schema.
drop extension if exists postgis_tiger_geocoder, postgis_topology, postgis cascade;
create extension postgis with schema extensions;
