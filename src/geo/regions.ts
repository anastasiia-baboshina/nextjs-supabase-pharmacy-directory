import regionData from "./england-regions.json";
import type { LatLng } from "@/domain/pharmacy";

/** Ring of [longitude, latitude] pairs. A polygon is an outer ring followed by hole rings. */
export type Ring = [number, number][];
export interface Region {
  slug: string;
  name: string;
  polygons: Ring[][];
}

/**
 * The nine statistical regions of England (ONS, "Regions December 2023 Boundaries EN BGC", simplified to about 1 km).
 * Contains public sector information licensed under the Open Government Licence v3.0.
 */
export const REGIONS = regionData as Region[];

function inRing(ring: Ring, lat: number, lng: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i] as [number, number];
    const [xj, yj] = ring[j] as [number, number];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Even-odd across the rings of one polygon, so holes are respected. */
function inPolygon(polygon: Ring[], lat: number, lng: number): boolean {
  return polygon.reduce((inside, ring) => (inRing(ring, lat, lng) ? !inside : inside), false);
}

export function regionAt(point: LatLng, regions: Region[] = REGIONS): Region | null {
  return regions.find((r) => r.polygons.some((p) => inPolygon(p, point.latitude, point.longitude))) ?? null;
}

/** Region slug for each area, from the middle of its pharmacies. Areas whose middle falls outside every region get no entry. */
export function regionsByArea(points: (LatLng & { areaSlug: string })[], regions: Region[] = REGIONS): Map<string, string> {
  const byArea = new Map<string, LatLng[]>();
  for (const p of points) byArea.set(p.areaSlug, [...(byArea.get(p.areaSlug) ?? []), p]);
  const out = new Map<string, string>();
  for (const [slug, pts] of byArea) {
    const lats = pts.map((p) => p.latitude).sort((a, b) => a - b);
    const lngs = pts.map((p) => p.longitude).sort((a, b) => a - b);
    const mid = { latitude: lats[Math.floor(lats.length / 2)] as number, longitude: lngs[Math.floor(lngs.length / 2)] as number };
    const r = regionAt(mid, regions);
    if (r) out.set(slug, r.slug);
  }
  return out;
}
