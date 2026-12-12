"use client";

import { Search } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import type { Area } from "@/domain/pharmacy";
import { AreaLinks } from "./area-links";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

/** Filter the A-Z area list as you type. The full list is rendered on the server, so crawlers and no-JS see it all. */
export function AreasBrowser({ areas, regionName }: { areas: Area[]; regionName?: string | null }) {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query.trim().toLowerCase());
  const shown = useMemo(() => (deferred ? areas.filter((a) => a.name.toLowerCase().includes(deferred)) : areas), [areas, deferred]);

  return (
    <div>
      <div className="relative max-w-md">
        <Label htmlFor="area-filter" className="sr-only">
          Find an area
        </Label>
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input id="area-filter" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a town or area" autoComplete="off" className="pl-9" />
      </div>
      <p role="status" aria-live="polite" className="mt-2 text-sm text-muted-foreground">
        {deferred ? `${shown.length.toLocaleString("en-GB")} of ${areas.length.toLocaleString("en-GB")} areas` : `${areas.length.toLocaleString("en-GB")} areas`}{regionName ? ` in ${regionName}` : ""}
      </p>
      <div className="mt-4">
        {shown.length ? <AreaLinks areas={shown} layout="columns" /> : <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">No area matches “{query.trim()}”. Try a shorter name.</p>}
      </div>
    </div>
  );
}
