-- Row Level Security: the public (anon/authenticated) can only READ active pharmacies.
-- There are deliberately NO insert/update/delete policies: all writes go through the
-- service role key (importer script / GitHub Action), which bypasses RLS and never
-- reaches the browser.

alter table public.pharmacies enable row level security;
alter table public.import_runs enable row level security;

create policy "Public can read active pharmacies"
  on public.pharmacies
  for select
  to anon, authenticated
  using (is_active);

-- Defence in depth: even if someone adds a permissive policy by mistake,
-- table privileges still block writes for the public roles.
revoke all on public.pharmacies from anon, authenticated;
grant select on public.pharmacies to anon, authenticated;

revoke all on public.import_runs from anon, authenticated;

-- The importer uses the service role. Grant explicitly so it works even when the project
-- was created with "Grant API access to new tables automatically" switched off.
grant all on public.pharmacies, public.import_runs to service_role;
grant usage, select on all sequences in schema public to service_role;
