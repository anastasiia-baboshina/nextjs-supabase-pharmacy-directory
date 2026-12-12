import type { Metadata } from "next";
import * as Sentry from "@sentry/nextjs";
import { SearchResultsMap } from "@/components/search-results-map";
import { PharmacyList } from "@/components/pharmacy-list";
import { SearchForm } from "@/components/search-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { PageTitle } from "@/components/ui/heading";
import { getPharmacyRepository, getPlaceGeocoder, getPostcodeResolver } from "@/data/gateway";
import { METRES_PER_MILE } from "@/domain/format";
import { normalisePostcode } from "@/domain/postcode";
import { isOpenNow } from "@/domain/opening-hours";
import { searchNearCoordinates, searchNearPlace, searchNearPostcode } from "@/services/search-service";

export const metadata: Metadata = {
  title: "Pharmacies near a place",
  robots: { index: false, follow: true }, // result pages are not useful to index
};

const MESSAGES = {
  invalid_postcode: { title: "Check the postcode", text: "That doesn't look like a UK postcode. Try something like “M1 1AE” or “SW1A 1AA”." },
  postcode_not_found: { title: "Postcode not found", text: "We couldn't find that postcode. Check it for typos and try again." },
  place_not_found: { title: "Place not found", text: "We couldn't find that place. Try a postcode, a town, or a street and town, for example “Baker Street, London”." },
  outside_england: { title: "Location outside England", text: "Your location doesn't look like it's in the UK. Enter a postcode instead." },
  lookup_unavailable: { title: "Search is temporarily unavailable", text: "This is temporary. Try again in a minute." },
} as const;

const RADII = [1, 3, 5, 10];
const SHOWN = 20;

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string; postcode?: string; lat?: string; lng?: string; hours?: string; open?: string; radius?: string }> }) {
  const { q, postcode, lat, lng, hours, open, radius } = await searchParams;
  const raw = (q ?? postcode ?? "").slice(0, 120);
  const openNow = open === "1";
  const onlyWithHours = hours === "1" || openNow; // "open now" can only be answered for pharmacies with known hours
  const radiusMiles = RADII.includes(Number(radius)) ? Number(radius) : 5;
  const here = lat !== undefined && lng !== undefined ? { latitude: Number(lat), longitude: Number(lng) } : null;
  const options = { onlyWithHours, radiusMetres: Math.round(radiusMiles * METRES_PER_MILE), limit: openNow ? 60 : SHOWN };
  const deps = { repository: getPharmacyRepository(), resolver: getPostcodeResolver(), geocoder: getPlaceGeocoder(), reportError: (e: unknown) => Sentry.captureException(e) };
  // "Use my location" (lat/lng) wins over a typed postcode.
  const located = here ? await searchNearCoordinates(here, deps, options) : null;
  const result = located
    ? located.kind === "ok"
      ? ({ kind: "ok", postcode: "your location", origin: located.origin, results: located.results } as const)
      : ({ kind: "outside_england" } as const)
    : raw.trim()
    ? normalisePostcode(raw)
      ? await searchNearPostcode(raw, deps, options)
      : await searchNearPlace(raw, deps, options).then((r) => (r.kind === "ok" ? ({ kind: "ok", postcode: r.label, origin: r.origin, results: r.results } as const) : r))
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
      <SearchForm defaultValue={raw} location={here && lat && lng ? { lat, lng } : undefined} onlyWithHours={hours === "1"} openNow={openNow} radiusMiles={radiusMiles} />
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
              <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
                <div className="order-2 lg:order-1">
                  <PharmacyList items={shown} />
                </div>
                <div className="order-1 lg:order-2">
                  <SearchResultsMap
                    className="lg:sticky lg:top-20 lg:h-[calc(100vh-11rem)]"
                    origin={result.origin}
                    originLabel={result.postcode}
                    pins={shown.flatMap((i) =>
                      i.pharmacy.latitude !== null && i.pharmacy.longitude !== null
                        ? [{ slug: i.pharmacy.slug, name: i.pharmacy.name, latitude: i.pharmacy.latitude, longitude: i.pharmacy.longitude, openNow: i.openNow }]
                        : [],
                    )}
                  />
                </div>
              </div>
            </>
          ))}
      </div>
    </>
  );
}
