import Link from "next/link";
import { EnglandMap, type MapCity } from "@/components/england-map";
import { SearchForm } from "@/components/search-form";
import { hasPublicSupabaseEnv } from "@/config/env";
import { getPharmacyRepository } from "@/data/gateway";
import { binPoints, medianCentre } from "@/services/density";

export const revalidate = 86_400;

const MAP_EXTRA_SLUGS = ["newcastle-upon-tyne", "carlisle", "norwich", "brighton", "plymouth"];

async function loadHome() {
  if (!hasPublicSupabaseEnv()) return null;
  const repo = getPharmacyRepository();
  const [areas, points, counts] = await Promise.all([repo.listAreas({ limit: 10 }), repo.listAllPoints(), repo.counts()]);
  // The biggest areas plus a few landmarks far north and south, so the whole country is on the map.
  const top = areas.slice(0, 7);
  const extra = (await Promise.all(MAP_EXTRA_SLUGS.filter((slug) => !top.some((a) => a.slug === slug)).map((slug) => repo.getArea(slug)))).flatMap((a) => (a ? [a] : []));
  const centred = await Promise.all([...top, ...extra].map(async (a) => ({ a, centre: medianCentre(await repo.listAreaPoints(a.slug)) })));
  const cities: MapCity[] = centred.flatMap(({ a, centre }) => (centre ? [{ name: a.name, slug: a.slug, ...centre }] : []));
  return { areas, counts, cells: binPoints(points), cities };
}

const nf = new Intl.NumberFormat("en-GB");

export default async function HomePage() {
  const data = await loadHome();
  const biggest = Math.max(1, ...(data?.areas.map((a) => a.pharmacyCount) ?? [1]));
  return (
    <>
      <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
        <div>
          <h1 className="text-4xl leading-[1.03] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Find the nearest NHS pharmacy, and see if it&apos;s open
          </h1>
          <p className="mt-4 max-w-lg text-lg text-muted-foreground">
            Search by postcode or use your location. Opening hours and a map for every community pharmacy in England.
          </p>
          <div className="mt-7 max-w-xl">
            <SearchForm showFilters={false} large />
          </div>
        </div>
        {data && (
          <div>
            <EnglandMap cells={data.cells} cities={data.cities} />
          </div>
        )}
      </section>

      {data && (
        <>
          <dl className="mt-12 grid grid-cols-1 divide-y rounded-2xl border bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <Fact value={nf.format(data.counts.total)} label="NHS community pharmacies" />
            <Fact value={nf.format(data.counts.withHours)} label="with opening hours listed" />
            <Fact value="Monthly" label="refresh from the NHS register" />
          </dl>

          <section className="mt-14" aria-labelledby="areas-heading">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="areas-heading" className="text-2xl font-extrabold tracking-tight">
                Biggest areas
              </h2>
              <Link href="/areas" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
                All areas A to Z
              </Link>
            </div>
            <ul className="mt-4 grid gap-x-10 sm:grid-cols-2">
              {data.areas.map((a) => (
                <li key={a.slug} className="border-b">
                  <Link href={`/area/${a.slug}`} className="group flex items-center gap-4 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                    <span className="w-36 shrink-0 truncate font-semibold group-hover:text-primary">{a.name}</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                      <span className="block h-full rounded-full bg-primary/70" style={{ width: `${Math.max(4, (a.pharmacyCount / biggest) * 100)}%` }} />
                    </span>
                    <span className="w-10 text-right text-sm text-muted-foreground tabular-nums">{a.pharmacyCount}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  );
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <div className="px-6 py-5">
      <dd className="text-3xl font-extrabold tracking-tight tabular-nums">{value}</dd>
      <dt className="mt-0.5 text-sm text-muted-foreground">{label}</dt>
    </div>
  );
}
