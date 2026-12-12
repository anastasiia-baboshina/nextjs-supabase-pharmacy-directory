import type { Metadata } from "next";
import { AreaLinks } from "@/components/area-links";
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
      <PageTitle>Browse by area</PageTitle>
      <div className="mt-6">
        <AreaLinks areas={areas} layout="columns" />
      </div>
    </>
  );
}
