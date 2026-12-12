import type { Metadata } from "next";
import * as Sentry from "@sentry/nextjs";
import { PharmacyCard } from "@/components/pharmacy-card";
import { SearchForm } from "@/components/search-form";
import { getPharmacyRepository, getPostcodeResolver } from "@/data/gateway";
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
      <h1 className="mb-4 text-2xl font-bold">Pharmacies near you</h1>
      <SearchForm defaultValue={raw} onlyWithHours={onlyWithHours} />
      <div className="mt-6" aria-live="polite">
        {result && result.kind !== "ok" && (
          <p role="alert" className="rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-900">
            {MESSAGES[result.kind]}
          </p>
        )}
        {result?.kind === "ok" && (
          <>
            <p className="mb-3 text-slate-600">
              {result.results.length === 0
                ? `No ${onlyWithHours ? "pharmacies with known opening hours" : "pharmacies"} within 5 miles of ${result.postcode}.`
                : `${result.results.length} nearest ${onlyWithHours ? "pharmacies with opening hours" : "pharmacies"} to ${result.postcode}`}
            </p>
            <ul className="space-y-3">
              {result.results.map((p) => (
                <PharmacyCard key={p.id} pharmacy={p} distanceMetres={p.distanceMetres} />
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
