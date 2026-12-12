"use client";

import { useMemo, useState } from "react";
import type { Area } from "@/domain/pharmacy";
import { cn } from "@/lib/utils";
import { AreasBrowser } from "./areas-browser";
import { ZonePicker } from "./zone-picker";

export interface RegionChip {
  slug: string;
  name: string;
}

/** Map and A-Z list for /areas. Choosing a region (on the map or with the chips) narrows the list to its areas. */
export function AreasExplorer({ areas, regions, regionOf }: { areas: Area[]; regions: RegionChip[]; regionOf: Record<string, string> }) {
  const [region, setRegion] = useState<string | null>(null);
  const shown = useMemo(() => (region ? areas.filter((a) => regionOf[a.slug] === region) : areas), [areas, regionOf, region]);
  const regionName = regions.find((r) => r.slug === region)?.name ?? null;

  return (
    <>
      <div className="mt-6">
        <ZonePicker selectedRegion={region} onSelectRegion={setRegion} />
      </div>
      <div role="group" aria-label="Regions of England" className="mt-4 flex flex-wrap gap-2">
        {regions.map((r) => (
          <button
            key={r.slug}
            type="button"
            aria-pressed={region === r.slug}
            onClick={() => setRegion(region === r.slug ? null : r.slug)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              region === r.slug ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-accent",
            )}
          >
            {r.name}
          </button>
        ))}
      </div>
      <div className="mt-8">
        <AreasBrowser areas={shown} regionName={regionName} />
      </div>
    </>
  );
}
