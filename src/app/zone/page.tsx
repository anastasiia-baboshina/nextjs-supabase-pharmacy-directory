import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AreaExplorer } from "@/components/area-explorer";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PageTitle } from "@/components/ui/heading";
import { MAX_LAT_SPAN, MAX_LNG_SPAN } from "@/domain/geo-limits";

export const metadata: Metadata = {
  title: "Pharmacies in a selected zone",
  robots: { index: false, follow: true },
};

const coord = z.string().min(1).transform(Number).pipe(z.number().finite());
const query = z.object({ south: coord, west: coord, north: coord, east: coord });

/** A rectangle picked on the map at /areas. The explorer follows the map from there, like on an area page. */
export default async function ZonePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const parsed = query.safeParse(Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])));
  if (!parsed.success) notFound();
  const b = parsed.data;
  const valid =
    b.south >= -90 && b.north <= 90 && b.west >= -180 && b.east <= 180 && b.south < b.north && b.west < b.east && b.north - b.south <= MAX_LAT_SPAN && b.east - b.west <= MAX_LNG_SPAN;
  if (!valid) notFound();
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Areas", href: "/areas" }, { label: "Selected zone" }]} />
      <PageTitle className="mt-4">Pharmacies in your zone</PageTitle>
      <p className="mt-2 text-muted-foreground">Move or zoom the map and the list follows it.</p>
      <div className="mt-6">
        <AreaExplorer areaName="Selected zone" initialBounds={b} />
      </div>
    </>
  );
}
