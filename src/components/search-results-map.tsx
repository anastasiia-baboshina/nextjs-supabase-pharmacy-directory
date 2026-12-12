"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { CROSS_SVG } from "./pharmacy-map";

export interface ResultPin {
  slug: string;
  name: string;
  latitude: number;
  longitude: number;
  /** true/false = open/closed now, null = hours unknown */
  openNow: boolean | null;
}

/** Search results on a map: the searched place as a dot, every result as a cross (lit when open now). */
export function SearchResultsMap({
  origin,
  pins,
  originLabel,
  className,
}: {
  origin: { latitude: number; longitude: number };
  pins: ResultPin[];
  originLabel: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current) return;
      map = L.map(ref.current, { scrollWheelZoom: false }).setView([origin.latitude, origin.longitude], 14);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);

      for (const p of pins) {
        const lit = p.openNow === true;
        const size = lit ? 30 : 24;
        const icon = L.divIcon({
          html: CROSS_SVG(lit ? "size-[30px] text-cross drop-shadow-[0_0_5px_var(--cross)]" : "size-6 text-muted-foreground"),
          className: "",
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });
        const box = document.createElement("div");
        const link = document.createElement("a");
        link.href = `/pharmacy/${p.slug}`;
        link.textContent = p.name;
        link.className = "font-semibold underline";
        const state = document.createElement("div");
        state.textContent = p.openNow === true ? "Open now" : p.openNow === false ? "Closed now" : "Hours not listed";
        box.append(link, state);
        L.marker([p.latitude, p.longitude], { icon, title: p.name, zIndexOffset: lit ? 500 : 0 }).addTo(map).bindPopup(box);
      }

      const here = L.divIcon({
        html: `<span class="block size-4 rounded-full border-2 border-background bg-primary shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary)_30%,transparent)]"></span>`,
        className: "",
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });
      L.marker([origin.latitude, origin.longitude], { icon: here, title: originLabel, zIndexOffset: 1000 }).addTo(map);
      if (pins.length > 0) {
        map.fitBounds(L.latLngBounds([[origin.latitude, origin.longitude], ...pins.map((p): [number, number] => [p.latitude, p.longitude])]), { padding: [30, 30], maxZoom: 16 });
      }
    })();
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [origin, pins, originLabel]);

  return <div ref={ref} role="region" aria-label={`Map of pharmacies near ${originLabel}`} className={cn("z-0 h-[45vh] w-full overflow-hidden rounded-xl border bg-muted", className)} />;
}
