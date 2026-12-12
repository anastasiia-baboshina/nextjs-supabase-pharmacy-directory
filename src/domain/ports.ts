import type { Area, Bounds, LatLng, Page, Pharmacy, PharmacyWithDistance } from "./pharmacy";

/** Read side: what the website needs. Implemented by the Supabase data-access layer. */
export interface PharmacyRepository {
  getBySlug(slug: string): Promise<Pharmacy | null>;
  getByOdsCode(odsCode: string): Promise<Pharmacy | null>;
  getArea(slug: string): Promise<Area | null>;
  listAreas(opts?: { limit?: number }): Promise<Area[]>;
  listByArea(areaSlug: string, opts: { page: number; pageSize: number }): Promise<Page<Pharmacy>>;
  /** Slugs (+ last change date) of every active pharmacy, for the sitemap. */
  listAllSlugs(): Promise<{ slug: string; lastChanged: string | null }[]>;
  listFeaturedSlugs(limit: number): Promise<string[]>;
  /** Pharmacies with coordinates inside a map rectangle (unordered, at most `limit`). */
  inBounds(bounds: Bounds, opts: { limit: number; onlyWithHours?: boolean }): Promise<Pharmacy[]>;
  /** Coordinates of every pharmacy in an area, to find its centre. */
  listAreaPoints(areaSlug: string): Promise<LatLng[]>;
  /** Coordinates of every pharmacy in England (for the density map on the home page). */
  listAllPoints(): Promise<(LatLng & { areaSlug: string })[]>;
  /** How many pharmacies have opening hours / how many there are in total. */
  counts(): Promise<{ total: number; withHours: number }>;
  nearest(
    origin: LatLng,
    opts: { radiusMetres: number; limit: number; onlyWithHours?: boolean },
  ): Promise<PharmacyWithDistance[]>;
}

export type PostcodeLookup =
  | { status: "found"; location: LatLng; country: string | null }
  | { status: "not_found" };

/** Turns a normalised postcode into coordinates. Throws only for infrastructure failures. */
export interface PostcodeResolver {
  resolve(postcode: string): Promise<PostcodeLookup>;
}

/** A place found by free-text search (street, town, landmark). */
export interface PlaceMatch {
  /** Short, human-readable name to show in the search box. */
  label: string;
  location: LatLng;
}

/** Turns free text ("Baker Street London", "Headingley") into places. Throws only for infrastructure failures. */
export interface PlaceGeocoder {
  search(query: string, opts?: { limit?: number }): Promise<PlaceMatch[]>;
}
