import type { LatLng, PharmacyWithDistance } from "@/domain/pharmacy";
import type { PharmacyRepository, PlaceGeocoder, PostcodeResolver } from "@/domain/ports";
import { normalisePostcode } from "@/domain/postcode";

export type NearestSearchResult =
  | { kind: "ok"; postcode: string; origin: LatLng; results: PharmacyWithDistance[] }
  | { kind: "invalid_postcode" }
  | { kind: "postcode_not_found"; postcode: string }
  | { kind: "lookup_unavailable"; postcode: string };

export interface SearchDeps {
  repository: Pick<PharmacyRepository, "nearest">;
  resolver: PostcodeResolver;
  /** Called with unexpected errors (wire to Sentry). Expected outcomes never throw. */
  reportError?: (err: unknown) => void;
}

export interface SearchOptions {
  radiusMetres?: number;
  limit?: number;
  /** Only branches whose opening hours we know. */
  onlyWithHours?: boolean;
}

export const DEFAULT_RADIUS_METRES = 8_000; // ~5 miles
export const DEFAULT_LIMIT = 20;

/**
 * Use case: "find pharmacies near this postcode".
 * Validates, resolves the postcode, asks the repository for the nearest branches.
 * All business rules live here, so pages/route handlers stay thin.
 */
export async function searchNearPostcode(
  rawPostcode: string,
  deps: SearchDeps,
  opts: SearchOptions = {},
): Promise<NearestSearchResult> {
  const postcode = normalisePostcode(rawPostcode);
  if (!postcode) return { kind: "invalid_postcode" };

  let lookup;
  try {
    lookup = await deps.resolver.resolve(postcode);
  } catch (err) {
    deps.reportError?.(err);
    return { kind: "lookup_unavailable", postcode };
  }
  if (lookup.status === "not_found") return { kind: "postcode_not_found", postcode };

  const results = await deps.repository.nearest(lookup.location, {
    radiusMetres: opts.radiusMetres ?? DEFAULT_RADIUS_METRES,
    limit: opts.limit ?? DEFAULT_LIMIT,
    onlyWithHours: opts.onlyWithHours ?? false,
  });
  return { kind: "ok", postcode, origin: lookup.location, results };
}

export type CoordinateSearchResult =
  | { kind: "ok"; origin: LatLng; results: PharmacyWithDistance[] }
  | { kind: "outside_england" };

/** Rough bounding box of Great Britain + Isle of Man. A guard against nonsense input, not a border. */
export function isPlausibleUkLocation({ latitude, longitude }: LatLng): boolean {
  return latitude >= 49.8 && latitude <= 60.9 && longitude >= -8.7 && longitude <= 1.9;
}

/** Use case: "find pharmacies near me" (browser geolocation). Same rules as the postcode search, minus the lookup. */
export async function searchNearCoordinates(
  origin: LatLng,
  deps: Pick<SearchDeps, "repository">,
  opts: SearchOptions = {},
): Promise<CoordinateSearchResult> {
  if (!Number.isFinite(origin.latitude) || !Number.isFinite(origin.longitude) || !isPlausibleUkLocation(origin)) {
    return { kind: "outside_england" };
  }
  const results = await deps.repository.nearest(origin, {
    radiusMetres: opts.radiusMetres ?? DEFAULT_RADIUS_METRES,
    limit: opts.limit ?? DEFAULT_LIMIT,
    onlyWithHours: opts.onlyWithHours ?? false,
  });
  return { kind: "ok", origin, results };
}

export type PlaceSearchResult =
  | { kind: "ok"; label: string; origin: LatLng; results: PharmacyWithDistance[] }
  | { kind: "place_not_found"; query: string }
  | { kind: "lookup_unavailable"; query: string }
  | { kind: "outside_england" };

/**
 * Use case: "find pharmacies near this street / town / landmark". The first geocoder match wins; places outside
 * the UK are rejected the same way as a location outside England.
 */
export async function searchNearPlace(
  query: string,
  deps: { repository: Pick<PharmacyRepository, "nearest">; geocoder: PlaceGeocoder; reportError?: (err: unknown) => void },
  opts: SearchOptions = {},
): Promise<PlaceSearchResult> {
  const q = query.trim().slice(0, 120);
  let matches;
  try {
    matches = await deps.geocoder.search(q, { limit: 1 });
  } catch (err) {
    deps.reportError?.(err);
    return { kind: "lookup_unavailable", query: q };
  }
  const best = matches[0];
  if (!best) return { kind: "place_not_found", query: q };
  const found = await searchNearCoordinates(best.location, deps, opts);
  return found.kind === "ok" ? { kind: "ok", label: best.label, origin: found.origin, results: found.results } : found;
}
