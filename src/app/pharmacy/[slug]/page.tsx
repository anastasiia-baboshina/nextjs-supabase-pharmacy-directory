import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { PharmacyCard } from "@/components/pharmacy-card";
import { hasPublicSupabaseEnv, siteUrl } from "@/config/env";
import { getPharmacyRepository } from "@/data/gateway";
import { formatAddress } from "@/domain/format";
import { googleMapsDirectionsUrl, googleMapsUrl } from "@/domain/maps";
import { DAY_NAMES, formatRanges, parseWeeklyHours } from "@/domain/opening-hours";
import { lookupPharmacyBySlug } from "@/services/pharmacy-page";
import { breadcrumbJsonLd, pharmacyJsonLd } from "@/seo/structured-data";

// ISR: pre-render a handful at build time, everything else on first request, refreshed daily.
export const revalidate = 86_400;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  if (!hasPublicSupabaseEnv()) return [];
  try {
    const slugs = await getPharmacyRepository().listFeaturedSlugs(50);
    return slugs.map((slug) => ({ slug }));
  } catch (err) {
    console.warn("generateStaticParams: skipping pre-render,", (err as Error).message);
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const found = await lookupPharmacyBySlug(slug, getPharmacyRepository());
  if (found.kind !== "found") return { title: "Pharmacy not found", robots: { index: false } };
  const p = found.pharmacy;
  return {
    title: `${p.name}, ${p.town || p.postcode}`,
    description: `${p.name} – ${formatAddress(p)}${p.phone ? `. Tel ${p.phone}` : ""}. NHS community pharmacy.`,
    alternates: { canonical: `/pharmacy/${p.slug}` },
  };
}

export default async function PharmacyPage({ params }: Props) {
  const { slug } = await params;
  const repo = getPharmacyRepository();
  const found = await lookupPharmacyBySlug(slug, repo);
  if (found.kind === "redirect") permanentRedirect(`/pharmacy/${found.slug}`);
  if (found.kind === "not_found") notFound();
  const p = found.pharmacy;
  const base = siteUrl();
  const weekly = p.openingHours ? parseWeeklyHours(p.openingHours) : null;

  const nearby =
    p.latitude !== null && p.longitude !== null
      ? (await repo.nearest({ latitude: p.latitude, longitude: p.longitude }, { radiusMetres: 5_000, limit: 6 }))
          .filter((n) => n.id !== p.id)
          .slice(0, 5)
      : [];

  return (
    <>
      <JsonLd data={pharmacyJsonLd(p, base)} />
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: "Home", path: "/" },
            ...(p.town ? [{ name: p.town, path: `/area/${p.areaSlug}` }] : []),
            { name: p.name, path: `/pharmacy/${p.slug}` },
          ],
          base,
        )}
      />
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-slate-500">
        <Link href="/" className="hover:underline">Home</Link>
        {p.town && (
          <>
            {" / "}
            <Link href={`/area/${p.areaSlug}`} className="hover:underline">{p.town}</Link>
          </>
        )}
      </nav>
      <h1 className="text-3xl font-bold">{p.name}</h1>
      <dl className="mt-6 grid gap-4 rounded-lg border border-slate-200 bg-white p-5 sm:grid-cols-2">
        <div>
          <dt className="text-xs uppercase tracking-wide text-slate-500">Address</dt>
          <dd className="mt-1">{formatAddress(p)}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-slate-500">Phone</dt>
          <dd className="mt-1">
            {p.phone ? (
              <a href={`tel:${p.phone.replace(/\s+/g, "")}`} className="text-brand-700 hover:underline">
                {p.phone}
              </a>
            ) : (
              "Not listed"
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-slate-500">NHS ODS code</dt>
          <dd className="mt-1 font-mono">{p.odsCode}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-slate-500">Google Maps</dt>
          <dd className="mt-1 flex flex-wrap gap-x-4">
            <a className="text-brand-700 hover:underline" href={googleMapsUrl(p)} target="_blank" rel="noopener noreferrer">
              View on Google Maps ↗
            </a>
            <a
              className="text-brand-700 hover:underline"
              href={googleMapsDirectionsUrl(p)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Directions ↗
            </a>
          </dd>
        </div>
        {p.latitude !== null && p.longitude !== null && (
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-500">Map</dt>
            <dd className="mt-1">
              <a
                className="text-brand-700 hover:underline"
                href={`https://www.openstreetmap.org/?mlat=${p.latitude}&mlon=${p.longitude}#map=17/${p.latitude}/${p.longitude}`}
                rel="noopener noreferrer"
              >
                View on OpenStreetMap
              </a>
            </dd>
          </div>
        )}
      </dl>

      {weekly && (
        <section className="mt-8" aria-labelledby="hours-heading">
          <h2 id="hours-heading" className="text-xl font-semibold">
            Opening hours
          </h2>
          <table className="mt-3 w-full max-w-md overflow-hidden rounded-lg border border-slate-200 bg-white text-sm">
            <tbody>
              {weekly.days.map((d, i) => (
                <tr key={d.day} className="border-b border-slate-100 last:border-0">
                  <th scope="row" className="px-4 py-2 text-left font-medium">
                    {DAY_NAMES[i]}
                  </th>
                  <td className="px-4 py-2">{formatRanges(d.ranges)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-slate-500">
            Opening hours © OpenStreetMap contributors (ODbL). They may be out of date or differ on bank holidays: please check with the pharmacy.
          </p>
        </section>
      )}

      {nearby.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">Other pharmacies nearby</h2>
          <ul className="mt-4 space-y-3">
            {nearby.map((n) => (
              <PharmacyCard key={n.id} pharmacy={n} distanceMetres={n.distanceMetres} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
