import { notFound } from "next/navigation";
import { AreaExplorer } from "@/components/area-explorer";
import { AreaListingView } from "@/components/area-listing-view";
import { JsonLd } from "@/components/json-ld";
import { siteUrl } from "@/config/env";
import { getPharmacyRepository } from "@/data/gateway";
import { areaViewport } from "@/services/map-search";
import { breadcrumbJsonLd } from "@/seo/structured-data";

import { AREA_PAGE_SIZE } from "@/config/pagination";


/** Data loading for the area routes (server side). The UI lives in AreaListingView. */
export async function loadArea(slug: string, page: number) {
  if (!Number.isInteger(page) || page < 1 || !/^[a-z0-9-]{1,80}$/.test(slug)) return null;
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
  // Page 1 gets the interactive map (opens on the town centre); later pages are plain A-Z lists.
  const viewport = page === 1 ? await areaViewport(slug, getPharmacyRepository()) : null;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Areas", path: "/areas" },
    { name: data.area.name, path: `/area/${data.area.slug}` },
  ];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs, siteUrl())} />
      <AreaListingView area={data.area} listing={data.listing} explorer={viewport ? <AreaExplorer areaName={data.area.name} initialBounds={viewport} /> : undefined} />
    </>
  );
}
