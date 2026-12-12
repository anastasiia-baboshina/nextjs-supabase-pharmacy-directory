# Pharmacy Directory (England)

Find the nearest NHS pharmacy and see if it is open. A demo directory of **10,448 community pharmacies** built on open data.

**[Live demo](https://pharmacy-directory-demo.vercel.app)** · Next.js 15 · TypeScript · Supabase (Postgres + PostGIS) · Tailwind 4 · Vitest

![Home page](docs/screenshots/home.png)

| Search by postcode, town or address | Browse England by region |
|---|---|
| ![Search results with a map](docs/screenshots/search.png) | ![Region map with everything outside England greyed out](docs/screenshots/areas.png) |
| **Pharmacy page with opening hours** | **Pick a zone, the list follows the map** |
| ![Pharmacy page](docs/screenshots/pharmacy.png) | ![Zone explorer](docs/screenshots/area.png) |

## Highlights

- **Search** by postcode, town, street or your location, sorted by distance (PostGIS), with "Open now" and distance filters.
- **Maps everywhere:** a map that follows the viewport like Google Maps, clickable regions of England, drag-a-rectangle zones.
- **Opening hours** for 1,870 branches (OpenStreetMap), shown as a weekly table and a live open/closed badge in London time.
- **SEO and speed:** ISR pages, sitemap with about 11k URLs, JSON-LD, loading states on every route.
- **Safe by design:** row-level security (public read-only), the service key never reaches the browser, and a bundle scan in CI checks it.
- **Data refresh:** idempotent importer plus a monthly GitHub Action.

> **Licence:** code is MIT (see `LICENSE`). The data keeps its own licences: NHS ODS and ONS under OGL v3.0, opening hours and maps © OpenStreetMap contributors (ODbL).

> **This is a demo** built on open data (NHS ODS, OpenStreetMap, ONS). It is not an official NHS service and not medical advice.
> Real client work is under NDA, so this repo shows how I structure, secure and ship this kind of site.

## Features in detail

| Feature | Where |
|---|---|
| Home page: search plus an England dot-map of pharmacy density | `src/app/page.tsx`, `src/components/england-map.tsx`, `src/services/density.ts` |
| Search by postcode, town, street or "use my location" (free text goes to OpenStreetMap Nominatim server-side, throttled and cached; swap `src/services/nominatim.ts` for a hosted geocoder in production) | `src/app/search`, `src/services/search-service.ts` |
| Areas page: pick one of the nine English regions on the map (outlined, everything outside England greyed out) or drag a rectangle; A-Z list with live search | `src/components/zone-picker.tsx`, `src/geo/` (ONS region boundaries, OGL v3.0), `/zone` |
| Area explorer: Google-Maps-style map that follows the viewport, filters (open now / hours known), OSM or Google embed switch | `src/components/area-explorer.tsx`, `/api/pharmacies/in-bounds` |
| Nearest pharmacies to a postcode (PostGIS, sorted by distance, invalid postcode handled) | `src/services/search-service.ts`, `supabase/migrations/…search_functions.sql` |
| Pharmacy detail page per branch (ISR, 24h revalidate): address, phone, **opening hours table**, Google Maps / directions links | `src/app/pharmacy/[slug]` |
| **"Only pharmacies with opening hours" filter** + "Open now" badge in search results (London time) | `src/app/search`, `src/domain/opening-hours.ts` |
| A-Z list by area (ISR): auto-loads while scrolling, then a button; numbered pages stay in `<noscript>` for crawlers | `src/components/area-more-list.tsx`, `/api/areas/[slug]/pharmacies` |
| SEO: `sitemap.xml` (~11k URLs), `robots.txt`, per-page metadata + canonical, JSON-LD `Pharmacy` + `BreadcrumbList` | `src/app/sitemap.ts`, `src/seo/` |
| Idempotent CSV importer + monthly refresh (GitHub Action) | `src/importer/`, `.github/workflows/refresh-data.yml` |
| Error monitoring with Sentry (env-driven, off when no DSN) | `instrumentation*.ts`, `sentry.*.config.ts` |
| Security: RLS read-only for the public, service key never in the browser | `supabase/migrations/…rls…`, `scripts/scan-bundle.ts` |

## Data source and licence

- **Source:** NHS England **Organisation Data Service (ODS)** — *Organisation Reference Data API*, role `RO182` (Pharmacy), status Active.
  Endpoint: `https://directory.spineservices.nhs.uk/ORD/2-0-0/` (open access, no key).
- **Licence:** ODS data is published under the **Open Government Licence v3.0** (NHS England states this on its ODS pages; I could not open
  digital.nhs.uk from my environment, so I confirmed it via search results from NHS-owned pages — please re-check before any commercial use).
  OGL requires attribution; the site footer carries it: *"Contains public sector information from the NHS Organisation Data Service, licensed under the Open Government Licence v3.0."*
- The bulk CSV on `files.digital.nhs.uk` returned HTTP 403 to scripted downloads, so `scripts/fetch-ods.ts` builds the same CSV from the ODS API
  (one list call + one detail call per pharmacy; ~11k calls, takes a few minutes). `data/sample-pharmacies.csv` is a **real** 300-row slice of that data
  (evenly spread across England) so you can try everything quickly. It is **not synthetic**.
- **Coordinates** come from [postcodes.io](https://postcodes.io) (open data, free, no key) when importing. Only new/changed postcodes are looked up.
- **Opening hours** are not part of ODS. They come from **OpenStreetMap** (© OpenStreetMap contributors, ODbL) via the Overpass API:
  `npm run enrich:hours` downloads English pharmacies that have an `opening_hours` tag and matches them to ODS branches by **distance (≤ 250 m) and a shared word in the name**.
  OSM rarely has the ODS code, so I chose precision over coverage: roughly **1 in 5 branches (~1,900 of 10,400)** get hours, and the rest show none.
  Hours can be out of date, so every page says "please check with the pharmacy". Re-running only writes changes and clears hours that no longer match.
- **Google Maps** links are plain URLs (search and directions). No API key, no Google script on the pages.
- Limitations: no services data (not in ODS); phone is missing for ~5% of branches; hours only for matched branches.

## Architecture

```
            Browser
               │
   ┌───────────▼────────────┐
   │ UI  src/app, components│  thin pages, no business logic, no SQL
   └───────────┬────────────┘
               │ calls
   ┌───────────▼────────────┐        ┌────────────────────────┐
   │ Services  src/services │───────▶│ postcodes.io resolver  │
   │ (use cases: search,    │        └────────────────────────┘
   │  page lookup)          │
   └───────────┬────────────┘
               │ depends on interfaces (src/domain/ports.ts)
   ┌───────────▼────────────┐
   │ Domain  src/domain     │  types, postcode rules, text/format helpers
   └───────────▲────────────┘  (no framework or DB imports)
               │ implements
   ┌───────────┴────────────┐
   │ Data access  src/data  │  typed Supabase client, repository, mappers
   │ gateway.ts = the ONE   │
   │ place that wires deps  │
   └───────────┬────────────┘
               │ anon key (RLS: read-only)
        Supabase Postgres + PostGIS

 Importer (CLI / GitHub Action) ── service-role key ──▶ same DB (src/importer, scripts/)
```

- **Layers:** `domain` (pure) → `data` (Supabase repository) → `services` (use cases) → `app` (pages/route handlers).
- **Typed Supabase client:** `createClient<Database>` with `src/data/database.types.ts`; column names exist only in the repository and mappers.
  Domain objects are camelCase; `snake_case` never leaks into the UI.
- **Single data gateway:** `src/data/gateway.ts` is the only file pages use to get a repository/resolver (and it is `server-only`).
- UI components are presentational (props in, markup out) and documented in Storybook; colours come only from design tokens (CSS variables).
- Route handlers and pages stay thin: parse input → call a service → render/return.
- The importer talks to the DB through a `PharmacyWriter` interface, so it is tested with an in-memory fake and runs for real against Postgres.

## UI: shadcn/ui, design tokens and Storybook

- **Stack:** Tailwind CSS 4 + [shadcn/ui](https://ui.shadcn.com) patterns (Radix primitives, `class-variance-authority`, `cn()`), `lucide-react` icons, Figtree font (self-hosted), `next-themes` for light/dark.
- **Components** (`src/components`) are presentational: data comes in through props, no fetching or business rules. Primitives live in `src/components/ui`
  (`Button`, `Badge`, `Card`, `Input`, `Select`, `SwitchField`, `Alert`, `Breadcrumb`, `DropdownMenu`, `Skeleton`, `PharmacyCross`, ...); feature components
  (`PharmacyCard`, `SearchForm`, `HoursTable`, `AreaExplorer`, ...) are built from them. Pages load data and compose.
- **Design idea:** a pharmacy sign shows a green cross when the pharmacy is open. The same cross is the logo, the open/closed marker on every card (lit = open now), the 404 icon, and the hero animation (switches on once on load, respects reduced motion).
- **Design tokens:** all colours are CSS variables in `src/app/globals.css` (oklch, shadcn naming: `background`, `card`, `primary`, `muted`, ... plus `success`, `warning`, `cross`, `hero`) with a light and a dark value, mapped to Tailwind classes via `@theme inline`.
  `tests/design-tokens.test.ts` checks that both themes define the same tokens, that each token is exposed to Tailwind, that every text/background pair meets WCAG AA (4.5:1) in both themes, and that components never use raw palette colours (`text-slate-500`, `#fff`, ...).
- **UX details:** sticky header, skip-to-content link, theme menu (Light / Dark / System, no flash), search filters (Open now, hours known, radius 1-10 miles) in a plain GET form that works without JavaScript, skeleton loading state, Call / Directions buttons on every card, today's row highlighted in the opening hours, Call / Directions pinned to the bottom of the screen on phones, clear empty and error messages.
- **Find near me:** "Use my location" (browser geolocation, coordinates are only sent to our own search URL), postcode autocomplete (`/api/postcode-suggest`, a validated proxy to postcodes.io) and a Leaflet/OpenStreetMap map on each pharmacy page with nearby pharmacies.
- **Area map (like Google Maps):** an area page opens on the town centre and its most central pharmacies; moving or zooming the map reloads the list and pins for the visible rectangle (`/api/pharmacies/in-bounds`, nearest to the middle first, capped at 80). Filters: open now, opening hours known. Zoomed out too far it asks to zoom in. The A-Z list below stays for SEO.
- **Storybook:** `npm run storybook` (http://localhost:6006): every component in all its states, whole screens (`Screens/Pages`), colour tokens. Use the **Theme** switch in the toolbar. `npm run build-storybook` is also run in CI.

## Database

Migrations are plain SQL in `supabase/migrations/` (apply in filename order):

1. `…init_pharmacies.sql` — PostGIS, `pharmacies` (natural key `ods_code`, generated `geography` column + GiST index), `import_runs`.
2. `…rls_and_policies.sql` — RLS on; **one** policy: `select` of active rows for `anon`/`authenticated`. No write policies, and write privileges are revoked.
3. `…search_functions.sql` — `nearest_pharmacies(lat, lng, max_distance_m, limit)` (`security invoker`, so RLS still applies) and the `pharmacy_areas` view.
4. `…opening_hours.sql` — `opening_hours` columns; `nearest_pharmacies` gets a `p_only_with_hours` argument.

## Run it locally

Requirements: Node 20+, Docker (for the local database). Uses npm.

```bash
npm install
cp .env.example .env.local        # then fill it in (see below)
```

**Option A — Supabase CLI (closest to production):**
```bash
npx supabase start                 # prints the local URL, anon key and service_role key
npx supabase db reset              # applies supabase/migrations
```
Put those three values in `.env.local`.

**Option B — light stand-in (Postgres+PostGIS + PostgREST, what I used for verification):**
```bash
docker compose -f dev/docker-compose.yml up -d
npm run dev:db:migrate
node dev/rest-proxy.mjs &          # maps /rest/v1 like Supabase does
npm run dev:keys > .env.local      # public local-only dev keys
```

Then:
```bash
npm run import                     # loads data/sample-pharmacies.csv (needs internet for postcodes.io)
npm run dev                        # http://localhost:3000
```

Useful scripts: `npm run storybook`, `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run scan:bundle`, `npm run smoke` (against a running server).

### Tests

- `npm test` runs unit tests: importer (parsing, bad rows, **idempotency**, geocode reuse, deactivation guard), distance search (service + repository), postcode rules,
  JSON-LD, bundle scanner, and a **route smoke test** of `GET /api/pharmacies/nearest`.
- `RUN_DB_TESTS=1 npx vitest run tests/db-integration.test.ts` (needs the local DB + env) checks PostGIS ordering against an independent haversine formula
  and proves **RLS blocks anon writes**. These are skipped by default so `npm test` needs no database.
- `npm run smoke` is an HTTP smoke test against a running build (home, API, sitemap, JSON-LD, 404).

## Environment variables

See `.env.example`. Nothing secret is committed (`.env*` is git-ignored except `.env.example`).

| Variable | Used by | Secret? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | website + importer | No (anon key is read-only through RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | importer / GitHub Action only | **Yes** |
| `NEXT_PUBLIC_SITE_URL` | sitemap, canonical URLs, JSON-LD | No |
| `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN` | error reporting (empty = disabled) | DSN is not a secret, but keep it in env |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | source-map upload at build (optional) | token is secret |

## Security

- **RLS:** public can only `select` active pharmacies. Inserts/updates/deletes by the anon key fail (tested against a real database).
  `import_runs` has RLS on and no policy, so it is invisible to the public.
- **Service key never reaches the client:** only `scripts/` and `src/importer/` read it; nothing under `src/app` imports the admin client;
  it has no `NEXT_PUBLIC_` prefix; `src/data/gateway.ts` is `server-only`.
  `npm run scan:bundle` scans `.next/static` for the exact key value, the variable name, `sb_secret_…` keys and any JWT with `role=service_role`. It runs in CI.
- Output is escaped by React; JSON-LD is serialised with `<` escaped; security headers set in `next.config.mjs`.

## Deployment runbook (Vercel + Supabase)

You need free accounts on GitHub, Supabase and Vercel (and optionally Sentry).

### 1. Supabase (database)
1. https://supabase.com → **New project**. **Region: West Europe (London) — `eu-west-2`.** Save the database password in your password manager.
2. **Project Settings → API**: copy the *Project URL*, the **publishable** key (older projects: *anon*) and the **secret** key (older projects: *service_role*). They go into `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`.
3. Apply the migrations — either:
   - SQL Editor: paste and run each file in `supabase/migrations/` in order, or
   - CLI: `npx supabase login && npx supabase link --project-ref <ref> && npx supabase db push`.
4. Check **Database → Extensions** shows `postgis` enabled (the first migration enables it).

### 2. Load the data
```bash
cp .env.example .env.local     # fill the three Supabase values
npm run fetch:ods              # ~11k pharmacies -> data/ods-full.csv (a few minutes)
npm run import -- data/ods-full.csv --deactivate-missing
npm run enrich:hours           # optional: opening hours from OpenStreetMap (~1 min)
```
(Quick try first? `npm run import` uses the 300-row sample.)

### 3. Vercel (hosting)
1. Push this repo to GitHub, then Vercel → **Add New → Project** → import it (framework auto-detected: Next.js).
2. **Environment Variables** (Production + Preview): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` (your final domain, e.g. `https://pharmacies.example.com`), and optionally the Sentry ones.
   **Do not** add `SUPABASE_SERVICE_ROLE_KEY` to Vercel — the website does not need it.
3. Deploy. Pages for pharmacies are generated on first visit and then cached for 24 h (ISR).

### 4. Custom domain and HTTPS
1. Vercel → Project → **Settings → Domains** → add your domain (`www.example.com` and/or the apex).
2. At your DNS provider, add what Vercel shows: an `A` record `76.76.21.21` for the apex (or the value Vercel displays) and a `CNAME` `cname.vercel-dns.com` for `www`.
3. Vercel issues the HTTPS certificate automatically (Let's Encrypt) and redirects HTTP → HTTPS. Wait for the green check.
4. Set `NEXT_PUBLIC_SITE_URL` to the final `https://…` origin and redeploy so sitemap/canonicals/JSON-LD use it.
5. Submit `https://your-domain/sitemap.xml` in Google Search Console.

### 5. Sentry (optional)
Create a Next.js project in Sentry, put the DSN in `SENTRY_DSN` and `NEXT_PUBLIC_SENTRY_DSN` on Vercel. For readable stack traces add `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN`.
Test: temporarily throw an error in a page, deploy, open it, and look for the event.

## Keeping the free Supabase project awake

Supabase **free** projects pause after about a week without activity, which would take the demo offline.
`.github/workflows/keep-alive.yml` reads one row every 3 days using the public anon key (same two secrets as above, no service key).
If the project ever does pause: Supabase dashboard → **Restore project**. On a paid plan you can delete this workflow.

## Data refresh runbook

**Automatic:** `.github/workflows/refresh-data.yml` runs on the 2nd of each month (04:00 UTC) and can be started by hand (Actions → *Refresh pharmacy data* → *Run workflow*).
Add three **repository secrets** (Settings → Secrets and variables → Actions): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
The first two are also used by the keep-alive workflow.

**Manual:**
```bash
npm run fetch:ods
npm run import -- data/ods-full.csv --deactivate-missing
```
What the import does (and why it is safe to re-run):
- Upserts by `ods_code`, so there are never duplicates; re-running gives the same data.
- Bad rows are rejected with their line number. If more than 5% are bad, **nothing is written** and the job fails.
- Only new/changed postcodes are geocoded.
- Opening hours are stored in separate columns that the importer never touches, so a refresh does not wipe them; `enrich:hours` updates them.
- With `--deactivate-missing`, branches absent from the file become `is_active = false` (hidden by RLS, not deleted). It refuses to do this for files with < 1000 valid rows.
- Each run is logged in the `import_runs` table. `--dry-run` validates without writing.
- Pages refresh within 24 h (ISR). To refresh immediately, redeploy on Vercel.

## How this was built with AI coding agents (Claude Code) and how everything was reviewed

I built this with **Claude Code** as a pair-programmer, working from a written brief (stack, features, rules) rather than free-form prompting.

How the work was split:
1. **Agent:** researched the data source (found that the bulk CSV blocks scripts, used the ODS API instead), proposed the layering, wrote migrations, repository, importer, pages and tests.
2. **Me:** set the constraints (no secrets in git, RLS-only reads, no deploy without my approval), reviewed every file, and decided scope.

How it was verified — not just "it compiles":
- **Tests first for the risky parts:** importer idempotency, bad rows and the "don't deactivate everything" guard are unit-tested; a failing test caught a wrong assumption of mine
  (I had claimed the *service* sorts results — the sorting is a guarantee of the repository/database, so the test now says that).
- **Real database checks:** migrations were run on Postgres + PostGIS; the integration tests prove RLS blocks anon writes and that PostGIS distances match an independent haversine calculation (within 0.5%).
- **Real data:** the full ODS file (10,448 England pharmacies) was imported twice; the second run geocoded nothing new.
- **Security:** `scan:bundle` on the production build, plus a unit test showing the scanner *does* fail on a bundle containing a service-role JWT.
- **Static checks:** TypeScript `strict` (+ `noUncheckedIndexedAccess`), ESLint, `next build`.
- **Human review checklist:** read all SQL; confirm no `NEXT_PUBLIC_` secret; confirm `git status` has no `.env*`; run the app and click through search, detail, area pages; read the JSON-LD.
- Things I would still do by hand before a real launch: a Lighthouse pass, a Search Console check, a manual look at RLS in the Supabase dashboard, and a load test.

## Project layout

```
src/domain/      types, postcode/text/format rules (pure)
src/data/        typed Supabase clients, repository, mappers, gateway
src/services/    use cases (search, page lookup), postcodes.io client
src/importer/    CSV parse/validate, geocoder, run-import, Supabase writer
src/seo/         JSON-LD builders
src/design/      colour tokens (light + dark), theme script, token story
src/components/  presentational components + Storybook stories (ui/ = primitives)
src/app/         pages, route handlers, sitemap, robots
scripts/         fetch-ods, import-pharmacies, scan-bundle, smoke
supabase/migrations/   SQL schema, RLS, functions
dev/             local Postgres+PostGIS+PostgREST stand-in
tests/           unit, route smoke, optional DB integration
```
