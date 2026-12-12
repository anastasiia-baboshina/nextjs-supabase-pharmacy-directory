import type { Metadata } from "next";
import * as Sentry from "@sentry/nextjs";
import { PharmacyList } from "@/components/pharmacy-list";
import { SearchForm } from "@/components/search-form";
import { Alert } from "@/components/ui/alert";
import { PageTitle } from "@/components/ui/heading";
import { getPharmacyRepository, getPostcodeResolver } from "@/data/gateway";
import { isOpenNow } from "@/domain/opening-hours";
import { searchNearPostcode } from "@/services/search-service";

export const metadata: Metadata = {
  title: "Pharmacies near a postcode",
  robots: { index: false, follow: true }, // result pages are not useful to index
};

const MESSAGES = {
  invalid_postcode: "That doesn't look like a UK postcode. Try something like “M1 1AE” or “SW1A 1AA”.",
  postcode_not_found: "We couldn't find that postcode. Please check it and try again.",
  lookup_unavailable: "Postcode lookup is temporarily unavailable. Please try again in a minute.",
} as const;

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ postcode?: string; hours?: string }> }) {
  const { postcode: raw = "", hours } = await searchParams;
  const onlyWithHours = hours === "1";
  const result = raw.trim()
    ? await searchNearPostcode(raw, {
        repository: getPharmacyRepository(),
        resolver: getPostcodeResolver(),
        reportError: (e) => Sentry.captureException(e),
      }, { onlyWithHours })
    : null;

  return (
    <>
      <div className="mb-4">
        <PageTitle>Pharmacies near you</PageTitle>
      </div>
      <SearchForm defaultValue={raw} onlyWithHours={onlyWithHours} />
      <div className="mt-6" aria-live="polite">
        {result && result.kind !== "ok" && <Alert>{MESSAGES[result.kind]}</Alert>}
        {result?.kind === "ok" && (
          <>
            <p className="mb-3 text-muted">
              {result.results.length === 0
                ? `No ${onlyWithHours ? "pharmacies with known opening hours" : "pharmacies"} within 5 miles of ${result.postcode}.`
                : `${result.results.length} nearest ${onlyWithHours ? "pharmacies with opening hours" : "pharmacies"} to ${result.postcode}`}
            </p>
            <PharmacyList
              items={result.results.map((p) => ({
                pharmacy: p,
                distanceMetres: p.distanceMetres,
                openNow: p.openingHours ? isOpenNow(p.openingHours) : null,
              }))}
            />
          </>
        )}
      </div>
    </>
  );
}
