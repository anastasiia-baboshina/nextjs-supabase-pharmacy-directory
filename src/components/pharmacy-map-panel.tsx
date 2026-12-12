"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { PharmacyMap, type MapPoint } from "./pharmacy-map";
import { GoogleMapsLogo, OpenStreetMapLogo } from "./ui/brand-logos";

export type MapProvider = "osm" | "google";
const STORAGE_KEY = "map-provider";

const OPTIONS: { id: MapProvider; label: string; Logo: typeof GoogleMapsLogo }[] = [
  { id: "osm", label: "OpenStreetMap", Logo: OpenStreetMapLogo },
  { id: "google", label: "Google Maps", Logo: GoogleMapsLogo },
];

/** Lets people pick the map they know. The choice is remembered. Google is only loaded if chosen. */
export function PharmacyMapPanel({ point, nearby, initial = "osm" }: { point: MapPoint; nearby?: MapPoint[]; initial?: MapProvider }) {
  const [provider, setProvider] = useState<MapProvider>(initial);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "osm" || saved === "google") setProvider(saved);
  }, []);

  function choose(p: MapProvider) {
    setProvider(p);
    localStorage.setItem(STORAGE_KEY, p);
  }

  return (
    <div>
      <div role="radiogroup" aria-label="Map provider" className="mb-3 inline-flex rounded-xl border bg-muted p-1">
        {OPTIONS.map(({ id, label, Logo }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={provider === id}
            onClick={() => choose(id)}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              provider === id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Logo className="size-5" />
            {label}
          </button>
        ))}
      </div>
      {provider === "osm" ? (
        <PharmacyMap point={point} nearby={nearby} />
      ) : (
        <>
          <iframe
            title={`Google Map showing ${point.name}`}
            src={`https://www.google.com/maps?q=${point.latitude},${point.longitude}&z=16&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="z-0 h-72 w-full rounded-xl border bg-muted sm:h-80"
          />
          <p className="mt-2 text-xs text-muted-foreground">This map is loaded from Google, which applies its own privacy policy.</p>
        </>
      )}
    </div>
  );
}
