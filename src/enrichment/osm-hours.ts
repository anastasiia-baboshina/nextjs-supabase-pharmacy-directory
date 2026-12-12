import { parseWeeklyHours } from "@/domain/opening-hours";

export interface OsmElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export interface Candidate {
  odsCode: string;
  name: string;
  latitude: number;
  longitude: number;
}

export interface HoursMatch {
  openingHours: string;
  osmRef: string; // e.g. "node/123"
  distanceMetres: number;
}

export const MAX_MATCH_DISTANCE_METRES = 250;

const STOP = new Set(["pharmacy", "chemist", "chemists", "ltd", "limited", "the", "and", "dispensing", "pharmacies", "uk", "health", "care"]);

function tokens(s: string | undefined): Set<string> {
  const out = new Set<string>();
  for (const t of (s ?? "").toLowerCase().replace(/['’]/g, "").match(/[a-z0-9]+/g) ?? []) if (!STOP.has(t)) out.add(t);
  return out;
}

export function haversineMetres(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6_371_008.8, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const cell = (lat: number, lon: number) => `${Math.round(lat * 100)}:${Math.round(lon * 100)}`;

/**
 * Matches OpenStreetMap pharmacies that have `opening_hours` to NHS ODS branches.
 * OSM rarely carries the ODS code, so we match on proximity (<= 250 m: ODS locations are postcode
 * centroids) AND a shared word in the name. Precision beats coverage: a wrong timetable is worse than none.
 */
export function matchOpeningHours(elements: OsmElement[], candidates: Candidate[]): Map<string, HoursMatch> {
  const grid = new Map<string, Candidate[]>();
  for (const c of candidates) {
    const k = cell(c.latitude, c.longitude);
    const list = grid.get(k);
    if (list) list.push(c);
    else grid.set(k, [c]);
  }

  const result = new Map<string, HoursMatch>();
  for (const el of elements) {
    const hours = el.tags?.opening_hours?.trim();
    if (!hours || !parseWeeklyHours(hours)) continue;
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    if (lat === undefined || lon === undefined) continue;

    const osmTokens = tokens(el.tags?.name);
    if (osmTokens.size === 0) continue; // unnamed shop: too risky to match
    let best: { c: Candidate; d: number } | null = null;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (const c of grid.get(cell(lat + dx * 0.01, lon + dy * 0.01)) ?? []) {
          const d = haversineMetres({ lat, lon }, { lat: c.latitude, lon: c.longitude });
          if (d > MAX_MATCH_DISTANCE_METRES) continue;
          const shared = [...tokens(c.name)].some((t) => osmTokens.has(t));
          if (shared && (!best || d < best.d)) best = { c, d };
        }
      }
    }
    if (!best) continue;
    const prev = result.get(best.c.odsCode);
    if (!prev || best.d < prev.distanceMetres) {
      result.set(best.c.odsCode, { openingHours: hours, osmRef: `${el.type}/${el.id}`, distanceMetres: best.d });
    }
  }
  return result;
}
