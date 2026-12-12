import type { Metadata } from "next";
import { AreasExplorer } from "@/components/areas-explorer";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PageTitle } from "@/components/ui/heading";
import { hasPublicSupabaseEnv } from "@/config/env";
import { getPharmacyRepository } from "@/data/gateway";
import { REGIONS, regionsByArea } from "@/geo/regions";

export const revalidate = 86_400;
export const metadata: Metadata = {
  title: "Browse pharmacies by area",
  description: "All towns and areas in England with NHS community pharmacies.",
  alternates: { canonical: "/areas" },
};

export default async function AreasPage() {
  const ready = hasPublicSupabaseEnv();
  const repo = ready ? getPharmacyRepository() : null;
  const [areas, points] = repo ? await Promise.all([repo.listAreas(), repo.listAllPoints()]) : [[], []];
  const regionOf = Object.fromEntries(regionsByArea(points));
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Areas" }]} />
      <PageTitle className="mt-4">Browse by area</PageTitle>
      <AreasExplorer areas={areas} regions={REGIONS.map((r) => ({ slug: r.slug, name: r.name }))} regionOf={regionOf} />
      <p className="mt-10 text-xs text-muted-foreground">Region boundaries: Office for National Statistics, Open Government Licence v3.0. Contains OS data © Crown copyright and database right.</p>
    </>
  );
}
