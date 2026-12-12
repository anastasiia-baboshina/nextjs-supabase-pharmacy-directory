import type { Pharmacy } from "@/domain/pharmacy";
import type { PharmacyRepository } from "@/domain/ports";

export type PharmacyPageLookup =
  | { kind: "found"; pharmacy: Pharmacy }
  | { kind: "redirect"; slug: string } // old URL: the name changed but the ODS code (slug suffix) matches
  | { kind: "not_found" };

/** Slugs end with the ODS code ("galexa-pharmacy-fa019"), so renamed branches keep working. */
export async function lookupPharmacyBySlug(
  slug: string,
  repo: Pick<PharmacyRepository, "getBySlug" | "getByOdsCode">,
): Promise<PharmacyPageLookup> {
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return { kind: "not_found" }; // no DB round trips for junk URLs
  const direct = await repo.getBySlug(slug);
  if (direct) return { kind: "found", pharmacy: direct };
  const code = slug.split("-").pop();
  if (code) {
    const byCode = await repo.getByOdsCode(code);
    if (byCode && byCode.slug !== slug) return { kind: "redirect", slug: byCode.slug };
  }
  return { kind: "not_found" };
}
