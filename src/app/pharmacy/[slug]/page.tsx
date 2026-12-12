import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { HoursTable } from "@/components/hours-table";
import { PharmacyActions, PharmacyDetails } from "@/components/pharmacy-details";
import { PharmacyMapPanel } from "@/components/pharmacy-map-panel";
import { PharmacyList } from "@/components/pharmacy-list";
import { PharmacyHeading } from "@/components/pharmacy-heading";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SectionTitle } from "@/components/ui/heading";
import { hasPublicSupabaseEnv, siteUrl } from "@/config/env";
import { getPharmacyRepository } from "@/data/gateway";
import { formatAddress } from "@/domain/format";
import { parseWeeklyHours } from "@/domain/opening-hours";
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
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          ...(p.town ? [{ label: p.town, href: `/area/${p.areaSlug}` }] : []),
          { label: p.name },
        ]}
      />
      <PharmacyHeading name={p.name} weekly={weekly} />
      <p className="mt-2 text-lg text-muted-foreground">{formatAddress(p)}</p>
      <div className="mt-5">
        <PharmacyActions pharmacy={p} />
      </div>

      <div className="mt-10 grid gap-10 md:grid-cols-2">
        {weekly && (
          <section aria-labelledby="hours-heading">
            <SectionTitle id="hours-heading" className="mb-3">
              Opening hours
            </SectionTitle>
            <HoursTable weekly={weekly} />
          </section>
        )}
        <section aria-labelledby="details-heading" className={weekly ? undefined : "md:col-span-2"}>
          <SectionTitle id="details-heading" className="mb-3">
            Details
          </SectionTitle>
          <PharmacyDetails pharmacy={p} />
        </section>
      </div>

      {p.latitude !== null && p.longitude !== null && (
        <section className="mt-10" aria-labelledby="map-heading">
          <SectionTitle id="map-heading" className="mb-3">
            On the map
          </SectionTitle>
          <PharmacyMapPanel
            point={{ slug: p.slug, name: p.name, latitude: p.latitude, longitude: p.longitude }}
            nearby={nearby.flatMap((n) => (n.latitude !== null && n.longitude !== null ? [{ slug: n.slug, name: n.name, latitude: n.latitude, longitude: n.longitude }] : []))}
          />
        </section>
      )}

      {nearby.length > 0 && (
        <section className="mt-12">
          <SectionTitle>Other pharmacies nearby</SectionTitle>
          <div className="mt-4">
            <PharmacyList items={nearby.map((n) => ({ pharmacy: n, distanceMetres: n.distanceMetres }))} />
          </div>
        </section>
      )}
    </>
  );
}
