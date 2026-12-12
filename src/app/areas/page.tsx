import type { Metadata } from "next";
import { AreaLinks } from "@/components/area-links";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PageTitle } from "@/components/ui/heading";
import { hasPublicSupabaseEnv } from "@/config/env";
import { getPharmacyRepository } from "@/data/gateway";

export const revalidate = 86_400;
export const metadata: Metadata = {
  title: "Browse pharmacies by area",
  description: "All towns and areas in England with NHS community pharmacies.",
  alternates: { canonical: "/areas" },
};

export default async function AreasPage() {
  const areas = hasPublicSupabaseEnv() ? await getPharmacyRepository().listAreas() : [];
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Areas" }]} />
      <PageTitle className="mt-4">Browse by area</PageTitle>
      <div className="mt-6">
        <AreaLinks areas={areas} layout="columns" />
      </div>
    </>
  );
}
