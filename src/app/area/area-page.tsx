import { notFound } from "next/navigation";
import { AreaListingView } from "@/components/area-listing-view";
import { JsonLd } from "@/components/json-ld";
import { siteUrl } from "@/config/env";
import { getPharmacyRepository } from "@/data/gateway";
import { breadcrumbJsonLd } from "@/seo/structured-data";

export const AREA_PAGE_SIZE = 30;

/** Data loading for the area routes (server side). The UI lives in AreaListingView. */
export async function loadArea(slug: string, page: number) {
  if (!Number.isInteger(page) || page < 1) return null;
  const repo = getPharmacyRepository();
  const area = await repo.getArea(slug);
  if (!area) return null;
  const listing = await repo.listByArea(slug, { page, pageSize: AREA_PAGE_SIZE });
  if (listing.items.length === 0) return null;
  return { area, listing };
}

export async function AreaPage({ slug, page }: { slug: string; page: number }) {
  const data = await loadArea(slug, page);
  if (!data) notFound();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Areas", path: "/areas" },
    { name: data.area.name, path: `/area/${data.area.slug}` },
  ];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs, siteUrl())} />
      <AreaListingView area={data.area} listing={data.listing} />
    </>
  );
}
