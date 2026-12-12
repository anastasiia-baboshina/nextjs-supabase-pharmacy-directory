"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface MapPoint {
  slug: string;
  name: string;
  latitude: number;
  longitude: number;
}

/** Map marker cross. `lit` adds a crisp translucent disc behind it (open now), no blur. */
export const CROSS_SVG = (cls: string, lit = false) =>
  `<svg viewBox="-3 -3 30 30" class="${cls}" aria-hidden="true">${lit ? '<circle cx="12" cy="12" r="14" fill="currentColor" opacity="0.18"/>' : ""}<path fill="currentColor" stroke="var(--background)" stroke-width="1.5" d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/></svg>`;

/**
 * OpenStreetMap map with the pharmacy shown as a lit cross, and nearby pharmacies as small crosses (click for a link).
 * Leaflet is loaded in the browser only, after the page is interactive. Tiles: OpenStreetMap (attribution shown).
 */
const NO_POINTS: MapPoint[] = []; // stable default: a fresh [] each render would rebuild the Leaflet map

export function PharmacyMap({ point, nearby = NO_POINTS, className }: { point: MapPoint; nearby?: MapPoint[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current) return;
      map = L.map(ref.current, { scrollWheelZoom: false }).setView([point.latitude, point.longitude], 15);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);

      for (const n of nearby) {
        const icon = L.divIcon({ html: CROSS_SVG("size-5 text-muted-foreground"), className: "", iconSize: [20, 20], iconAnchor: [10, 10] });
        const link = document.createElement("a");
        link.href = `/pharmacy/${n.slug}`;
        link.textContent = n.name;
        link.className = "font-semibold underline";
        L.marker([n.latitude, n.longitude], { icon, title: n.name }).addTo(map).bindPopup(link);
      }
      const main = L.divIcon({
        html: CROSS_SVG("size-9 text-cross", true),
        className: "",
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });
      L.marker([point.latitude, point.longitude], { icon: main, title: point.name, zIndexOffset: 1000 }).addTo(map);
      if (nearby.length > 0) {
        // Show the pharmacy and its neighbours together, but never zoom out so far that streets disappear.
        map.fitBounds(L.latLngBounds([[point.latitude, point.longitude], ...nearby.map((n): [number, number] => [n.latitude, n.longitude])]), { padding: [40, 40], maxZoom: 16 });
      }
    })();
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [point, nearby]);

  return (
    <div
      ref={ref}
      role="region"
      aria-label={`Map showing ${point.name}`}
      className={cn("z-0 h-72 w-full overflow-hidden rounded-xl border bg-muted sm:h-80", className)}
    />
  );
}
