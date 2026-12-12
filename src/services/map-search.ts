import type { Bounds, LatLng, Pharmacy } from "@/domain/pharmacy";
import type { PharmacyRepository } from "@/domain/ports";
import { MAX_LAT_SPAN, MAX_LNG_SPAN } from "@/domain/geo-limits";
import { isOpenNow } from "@/domain/opening-hours";

export interface MapItem {
  pharmacy: Pharmacy;
  /** true/false = open/closed right now, null = opening hours unknown. */
  openNow: boolean | null;
}

export type BoundsSearchResult =
  | { kind: "ok"; items: MapItem[]; /** more pharmacies exist in this view than are returned */ truncated: boolean }
  | { kind: "too_wide" }
  | { kind: "invalid" };

export interface BoundsSearchOptions {
  openNow?: boolean;
  onlyWithHours?: boolean;
  limit?: number;
  now?: Date;
}

/** Zoomed out further than this (about a large county) and we ask people to zoom in instead of drawing thousands of pins. */
export { MAX_LAT_SPAN, MAX_LNG_SPAN };
export const MAP_LIMIT = 80;
const FETCH_CAP = 600;

export const boundsCentre = (b: Bounds): LatLng => ({ latitude: (b.south + b.north) / 2, longitude: (b.west + b.east) / 2 });

function approxDistance(a: LatLng, b: LatLng): number {
  // Equirectangular approximation: fine for ranking pins inside one city-sized view.
  const dx = (a.longitude - b.longitude) * Math.cos(((a.latitude + b.latitude) / 2) * (Math.PI / 180));
  const dy = a.latitude - b.latitude;
  return dx * dx + dy * dy;
}

/**
 * Use case: "what is on this part of the map?". Like Google Maps, the pins nearest to the middle of the view
 * win when there are too many. Optionally only the ones that are open right now.
 */
export async function searchInBounds(
  b: Bounds,
  deps: { repository: Pick<PharmacyRepository, "inBounds"> },
  opts: BoundsSearchOptions = {},
): Promise<BoundsSearchResult> {
  const values = [b.south, b.west, b.north, b.east];
  if (!values.every(Number.isFinite) || b.south >= b.north || b.west >= b.east) return { kind: "invalid" };
  if (b.south < -90 || b.north > 90 || b.west < -180 || b.east > 180) return { kind: "invalid" };
  if (b.north - b.south > MAX_LAT_SPAN || b.east - b.west > MAX_LNG_SPAN) return { kind: "too_wide" };

  const limit = opts.limit ?? MAP_LIMIT;
  const needHours = Boolean(opts.openNow || opts.onlyWithHours);
  const rows = await deps.repository.inBounds(b, { limit: FETCH_CAP, onlyWithHours: needHours });
  const centre = boundsCentre(b);
  const now = opts.now ?? new Date();

  let items: MapItem[] = rows.map((pharmacy) => ({
    pharmacy,
    openNow: pharmacy.openingHours ? isOpenNow(pharmacy.openingHours, now) : null,
  }));
  if (opts.openNow) items = items.filter((i) => i.openNow === true);
  items.sort(
    (x, y) =>
      approxDistance({ latitude: x.pharmacy.latitude ?? 0, longitude: x.pharmacy.longitude ?? 0 }, centre) -
      approxDistance({ latitude: y.pharmacy.latitude ?? 0, longitude: y.pharmacy.longitude ?? 0 }, centre),
  );
  return { kind: "ok", items: items.slice(0, limit), truncated: items.length > limit || rows.length >= FETCH_CAP };
}

/**
 * The first view of an area: centred on the middle of the town (median of its pharmacies, so a far-flung outlier
 * does not drag it), zoomed to roughly its 25 most central pharmacies.
 */
export async function areaViewport(areaSlug: string, repository: Pick<PharmacyRepository, "listAreaPoints">): Promise<Bounds | null> {
  const points = await repository.listAreaPoints(areaSlug);
  if (points.length === 0) return null;
  const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;
  const centre = { latitude: median(points.map((p) => p.latitude)), longitude: median(points.map((p) => p.longitude)) };
  const core = [...points].sort((a, b) => approxDistance(a, centre) - approxDistance(b, centre)).slice(0, 25);
  const lat = core.map((p) => p.latitude);
  const lng = core.map((p) => p.longitude);
  const pad = (min: number, max: number) => Math.max((max - min) * 0.15, 0.004);
  return {
    south: Math.min(...lat) - pad(Math.min(...lat), Math.max(...lat)),
    north: Math.max(...lat) + pad(Math.min(...lat), Math.max(...lat)),
    west: Math.min(...lng) - pad(Math.min(...lng), Math.max(...lng)),
    east: Math.max(...lng) + pad(Math.min(...lng), Math.max(...lng)),
  };
}
