import { notFound } from "next/navigation";
import { Pagination } from "@/components/pagination";
import { PharmacyCard } from "@/components/pharmacy-card";
import { JsonLd } from "@/components/json-ld";
import { getPharmacyRepository } from "@/data/gateway";
import { siteUrl } from "@/config/env";
import { breadcrumbJsonLd } from "@/seo/structured-data";

export const AREA_PAGE_SIZE = 30;

export async function loadArea(slug: string, page: number) {
  if (!Number.isInteger(page) || page < 1) return null;
  const repo = getPharmacyRepository();
  const area = await repo.getArea(slug);
  if (!area) return null;
  const listing = await repo.listByArea(slug, { page, pageSize: AREA_PAGE_SIZE });
  if (listing.items.length === 0) return null;
  return { area, listing };
}

export async function AreaListing({ slug, page }: { slug: string; page: number }) {
  const data = await loadArea(slug, page);
  if (!data) notFound();
  const { area, listing } = data;
  const totalPages = Math.ceil(listing.total / AREA_PAGE_SIZE);
  const base = siteUrl();
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: "Home", path: "/" },
            { name: "Areas", path: "/areas" },
            { name: area.name, path: `/area/${area.slug}` },
          ],
          base,
        )}
      />
      <h1 className="text-3xl font-bold">Pharmacies in {area.name}</h1>
      <p className="mt-2 text-slate-600">
        {area.pharmacyCount} NHS community pharmacies listed in {area.name}.
      </p>
      <ul className="mt-6 space-y-3">
        {listing.items.map((p) => (
          <PharmacyCard key={p.id} pharmacy={p} />
        ))}
      </ul>
      <Pagination
        page={page}
        totalPages={totalPages}
        hrefFor={(n) => (n === 1 ? `/area/${area.slug}` : `/area/${area.slug}/page/${n}`)}
      />
    </>
  );
}
