import type { MetadataRoute } from "next";
import { hasPublicSupabaseEnv, siteUrl } from "@/config/env";
import { getPharmacyRepository } from "@/data/gateway";

export const revalidate = 86_400;

// A single sitemap holds up to 50,000 URLs; England has ~11k pharmacies + ~3k areas.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/areas`, changeFrequency: "weekly", priority: 0.6 },
  ];
  if (!hasPublicSupabaseEnv()) return entries;

  const repo = getPharmacyRepository();
  const [areas, slugs] = await Promise.all([repo.listAreas(), repo.listAllSlugs()]);
  for (const a of areas) {
    entries.push({ url: `${base}/area/${a.slug}`, changeFrequency: "monthly", priority: 0.6 });
  }
  for (const s of slugs) {
    entries.push({
      url: `${base}/pharmacy/${s.slug}`,
      ...(s.lastChanged ? { lastModified: s.lastChanged } : {}),
      changeFrequency: "monthly",
      priority: 0.5,
    });
  }
  return entries;
}
