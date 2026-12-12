import type { LatLng } from "@/domain/pharmacy";

export interface DensityCell {
  /** Cell centre. */
  latitude: number;
  longitude: number;
  count: number;
}

/** England and its islands, for the home page map. */
export const ENGLAND_BOUNDS = { south: 49.85, north: 55.85, west: -6.5, east: 1.85 } as const;

/** Square cells (in kilometres on the ground, roughly) so the dots form an undistorted picture. */
export function binPoints(points: LatLng[], cellDegrees = 0.07, refLatitude = 52.5): DensityCell[] {
  const cellLng = cellDegrees / Math.cos((refLatitude * Math.PI) / 180);
  const cells = new Map<string, DensityCell>();
  for (const p of points) {
    const row = Math.floor((p.latitude - ENGLAND_BOUNDS.south) / cellDegrees);
    const col = Math.floor((p.longitude - ENGLAND_BOUNDS.west) / cellLng);
    if (p.latitude < ENGLAND_BOUNDS.south || p.latitude > ENGLAND_BOUNDS.north || p.longitude < ENGLAND_BOUNDS.west || p.longitude > ENGLAND_BOUNDS.east) continue;
    const key = `${row}:${col}`;
    const cell = cells.get(key);
    if (cell) cell.count += 1;
    else
      cells.set(key, {
        latitude: ENGLAND_BOUNDS.south + (row + 0.5) * cellDegrees,
        longitude: ENGLAND_BOUNDS.west + (col + 0.5) * cellLng,
        count: 1,
      });
  }
  return [...cells.values()];
}

/** Median centre of a set of points (an outlier does not drag it). */
export function medianCentre(points: LatLng[]): LatLng | null {
  if (points.length === 0) return null;
  const mid = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;
  return { latitude: mid(points.map((p) => p.latitude)), longitude: mid(points.map((p) => p.longitude)) };
}
