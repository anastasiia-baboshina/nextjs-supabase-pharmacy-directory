import type { Metadata } from "next";
import Link from "next/link";
import { getPharmacyRepository } from "@/data/gateway";
import { hasPublicSupabaseEnv } from "@/config/env";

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
      <h1 className="text-3xl font-bold">Browse by area</h1>
      <ul className="mt-6 columns-2 gap-6 text-sm sm:columns-3">
        {areas.map((a) => (
          <li key={a.slug} className="mb-1">
            <Link href={`/area/${a.slug}`} className="text-brand-700 hover:underline">
              {a.name}
            </Link>{" "}
            <span className="text-slate-500">({a.pharmacyCount})</span>
          </li>
        ))}
      </ul>
    </>
  );
}
