import type { Metadata } from "next";
import { AreaPage as AreaPageContent, loadArea } from "../area-page";
import { hasPublicSupabaseEnv } from "@/config/env";
import { getPharmacyRepository } from "@/data/gateway";

export const revalidate = 86_400; // ISR: pages are generated on first visit, then refreshed daily
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

// Pre-render the biggest areas; every other area is generated on first visit (ISR).
export async function generateStaticParams() {
  if (!hasPublicSupabaseEnv()) return [];
  try {
    return (await getPharmacyRepository().listAreas({ limit: 20 })).map((a) => ({ slug: a.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadArea(slug, 1);
  if (!data) return { title: "Area not found" };
  return {
    title: `Pharmacies in ${data.area.name}`,
    description: `Find ${data.area.pharmacyCount} NHS community pharmacies in ${data.area.name}: addresses and phone numbers.`,
    alternates: { canonical: `/area/${slug}` },
  };
}

export default async function AreaPage({ params }: Props) {
  const { slug } = await params;
  return <AreaPageContent slug={slug} page={1} />;
}
