import type { Metadata } from "next";
import * as Sentry from "@sentry/nextjs";
import { PharmacyList } from "@/components/pharmacy-list";
import { SearchForm } from "@/components/search-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { PageTitle } from "@/components/ui/heading";
import { getPharmacyRepository, getPostcodeResolver } from "@/data/gateway";
import { isOpenNow } from "@/domain/opening-hours";
import { searchNearPostcode } from "@/services/search-service";

export const metadata: Metadata = {
  title: "Pharmacies near a postcode",
  robots: { index: false, follow: true }, // result pages are not useful to index
};

const MESSAGES = {
  invalid_postcode: { title: "Check the postcode", text: "That doesn't look like a UK postcode. Try something like “M1 1AE” or “SW1A 1AA”." },
  postcode_not_found: { title: "Postcode not found", text: "We couldn't find that postcode. Check it for typos and try again." },
  lookup_unavailable: { title: "Postcode lookup is unavailable", text: "This is temporary. Try again in a minute." },
} as const;

const METRES_PER_MILE = 1609.344;
const RADII = [1, 3, 5, 10];
const SHOWN = 20;

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ postcode?: string; hours?: string; open?: string; radius?: string }> }) {
  const { postcode: raw = "", hours, open, radius } = await searchParams;
  const openNow = open === "1";
  const onlyWithHours = hours === "1" || openNow; // "open now" can only be answered for pharmacies with known hours
  const radiusMiles = RADII.includes(Number(radius)) ? Number(radius) : 5;
  const result = raw.trim()
    ? await searchNearPostcode(raw, {
        repository: getPharmacyRepository(),
        resolver: getPostcodeResolver(),
        reportError: (e) => Sentry.captureException(e),
      }, { onlyWithHours, radiusMetres: Math.round(radiusMiles * METRES_PER_MILE), limit: openNow ? 60 : SHOWN })
    : null;

  const shown =
    result?.kind === "ok"
      ? result.results
          .map((p) => ({ pharmacy: p, distanceMetres: p.distanceMetres, openNow: p.openingHours ? isOpenNow(p.openingHours) : null }))
          .filter((i) => !openNow || i.openNow === true)
          .slice(0, SHOWN)
      : [];
  const kind = openNow ? "pharmacies open now" : onlyWithHours ? "pharmacies with known opening hours" : "pharmacies";

  return (
    <>
      <div className="mb-4">
        <PageTitle>Pharmacies near you</PageTitle>
      </div>
      <SearchForm defaultValue={raw} onlyWithHours={hours === "1"} openNow={openNow} radiusMiles={radiusMiles} />
      <div className="mt-6" aria-live="polite">
        {result && result.kind !== "ok" && (
          <Alert variant="warning">
            <AlertCircle />
            <div>
              <AlertTitle>{MESSAGES[result.kind].title}</AlertTitle>
              <AlertDescription>{MESSAGES[result.kind].text}</AlertDescription>
            </div>
          </Alert>
        )}
        {result?.kind === "ok" &&
          (shown.length === 0 ? (
            <Alert>
              <AlertCircle />
              <div>
                <AlertTitle>No {kind} within {radiusMiles} {radiusMiles === 1 ? "mile" : "miles"} of {result.postcode}</AlertTitle>
                <AlertDescription>
                  {openNow || onlyWithHours ? "Turn off the filters or widen the distance to see more." : "Try a wider distance."}
                </AlertDescription>
              </div>
            </Alert>
          ) : (
            <>
              <p className="mb-3 text-sm text-muted-foreground">
                {shown.length} nearest {kind} to <span className="font-semibold text-foreground">{result.postcode}</span>
              </p>
              <PharmacyList items={shown} />
            </>
          ))}
      </div>
    </>
  );
}
