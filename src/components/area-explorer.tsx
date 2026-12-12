"use client";

import "leaflet/dist/leaflet.css";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Bounds } from "@/domain/pharmacy";
import { formatAddress } from "@/domain/format";
import type { BoundsSearchResult, MapItem } from "@/services/map-search";
import { CROSS_SVG } from "./pharmacy-map";
import { PharmacyCard } from "./pharmacy-card";
import { LocateFixed } from "lucide-react";
import { Button } from "./ui/button";
import { SwitchField } from "./ui/switch-field";

type Status = "loading" | "ok" | "too_wide" | "error";

/**
 * Map + list for an area, like Google Maps: it opens on the town centre and its most central pharmacies,
 * and whenever the map is moved or zoomed the list and pins follow the visible rectangle.
 * Filters (open now / hours known) apply to what is shown.
 */
export function AreaExplorer({ areaName, initialBounds }: { areaName: string; initialBounds: Bounds }) {
  const mapEl = useRef<HTMLDivElement>(null);
  const map = useRef<import("leaflet").Map | null>(null);
  const leaflet = useRef<typeof import("leaflet") | null>(null);
  const layer = useRef<import("leaflet").LayerGroup | null>(null);
  const markers = useRef(new Map<string, import("leaflet").Marker>());
  const programmatic = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const abort = useRef<AbortController>(undefined);

  const [openOnly, setOpenOnly] = useState(false);
  const [hoursOnly, setHoursOnly] = useState(false);
  const filters = useRef({ openOnly, hoursOnly });
  filters.current = { openOnly, hoursOnly };

  const [items, setItems] = useState<MapItem[]>([]);
  const [truncated, setTruncated] = useState(false);
  const [status, setStatus] = useState<Status>("loading");

  const load = useCallback(async () => {
    const m = map.current;
    if (!m) return;
    const b = m.getBounds();
    const qs = new URLSearchParams({ south: String(b.getSouth()), west: String(b.getWest()), north: String(b.getNorth()), east: String(b.getEast()) });
    if (filters.current.openOnly) qs.set("open", "1");
    if (filters.current.hoursOnly) qs.set("hours", "1");
    abort.current?.abort();
    const ctrl = (abort.current = new AbortController());
    setStatus("loading");
    try {
      const res = await fetch(`/api/pharmacies/in-bounds?${qs}`, { signal: ctrl.signal });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as BoundsSearchResult;
      if (data.kind === "too_wide") {
        setItems([]);
        setStatus("too_wide");
      } else if (data.kind === "ok") {
        setItems(data.items);
        setTruncated(data.truncated);
        setStatus("ok");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setStatus("error");
    }
  }, []);

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !mapEl.current) return;
      leaflet.current = L;
      const m = L.map(mapEl.current, { scrollWheelZoom: true });
      map.current = m;
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(m);
      layer.current = L.layerGroup().addTo(m);
      m.fitBounds([[initialBounds.south, initialBounds.west], [initialBounds.north, initialBounds.east]]);
      m.on("moveend", () => {
        if (programmatic.current) {
          programmatic.current = false; // moved by "Show on map": keep the list as it is
          return;
        }
        clearTimeout(timer.current);
        timer.current = setTimeout(load, 350);
      });
      load();
    })();
    return () => {
      cancelled = true;
      clearTimeout(timer.current);
      abort.current?.abort();
      map.current?.remove();
      map.current = null;
    };
  }, [initialBounds, load]);

  // Filters changed: reload for the current view.
  useEffect(() => {
    if (map.current) load();
  }, [openOnly, hoursOnly, load]);

  // Draw pins for the current items.
  useEffect(() => {
    const L = leaflet.current;
    const group = layer.current;
    if (!L || !group) return;
    group.clearLayers();
    markers.current.clear();
    for (const { pharmacy: p, openNow } of items) {
      if (p.latitude === null || p.longitude === null) continue;
      const lit = openNow === true;
      const size = lit ? 30 : 24;
      const icon = L.divIcon({
        html: CROSS_SVG(lit ? `size-[30px] text-cross drop-shadow-[0_0_5px_var(--cross)]` : `size-6 text-muted-foreground`),
        className: "",
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });
      const popup = document.createElement("div");
      const link = document.createElement("a");
      link.href = `/pharmacy/${p.slug}`;
      link.textContent = p.name;
      link.className = "font-semibold underline";
      const status = document.createElement("div");
      status.textContent = openNow === true ? "Open now" : openNow === false ? "Closed now" : "Hours not listed";
      const addr = document.createElement("div");
      addr.textContent = formatAddress(p);
      addr.className = "text-xs";
      popup.append(link, status, addr);
      markers.current.set(p.id, L.marker([p.latitude, p.longitude], { icon, title: p.name, zIndexOffset: lit ? 500 : 0 }).addTo(group).bindPopup(popup));
    }
  }, [items]);

  function recentre() {
    map.current?.fitBounds([[initialBounds.south, initialBounds.west], [initialBounds.north, initialBounds.east]]);
  }

  function showOnMap(id: string, lat: number, lng: number) {
    const m = map.current;
    if (!m) return;
    programmatic.current = true;
    m.setView([lat, lng], Math.max(m.getZoom(), 16));
    markers.current.get(id)?.openPopup();
    mapEl.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  const message =
    status === "loading"
      ? "Loading pharmacies…"
      : status === "too_wide"
        ? "Zoom in to see pharmacies."
        : status === "error"
          ? "Couldn't load pharmacies. Move the map to try again."
          : items.length === 0
            ? openOnly || hoursOnly
              ? "No pharmacies match these filters in this view. Move the map or turn a filter off."
              : "No pharmacies in this view. Move the map."
            : `${items.length}${truncated ? "+" : ""} pharmacies in this view${truncated ? ". Zoom in to see all" : ""}`;

  return (
    <section aria-labelledby="explorer-heading" className="mt-6">
      <h2 id="explorer-heading" className="sr-only">
        Pharmacies in {areaName} on the map
      </h2>
      <div className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-2">
        <SwitchField label="Open now" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} />
        <SwitchField label="Opening hours known" checked={hoursOnly} onChange={(e) => setHoursOnly(e.target.checked)} />
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          {message}
        </p>
        <Button type="button" variant="outline" size="sm" onClick={recentre}>
          <LocateFixed /> Back to {areaName} centre
        </Button>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <ul className="order-2 space-y-3 lg:order-1 lg:max-h-[calc(100vh-11rem)] lg:overflow-y-auto lg:pr-1" aria-label="Pharmacies in the visible map area">
          {items.map(({ pharmacy, openNow }) => (
            <PharmacyCard
              key={pharmacy.id}
              pharmacy={pharmacy}
              openNow={openNow}
              onShowOnMap={pharmacy.latitude !== null && pharmacy.longitude !== null ? () => showOnMap(pharmacy.id, pharmacy.latitude!, pharmacy.longitude!) : undefined}
            />
          ))}
        </ul>
        <div className="order-1 lg:order-2">
          <div
            ref={mapEl}
            role="region"
            aria-label={`Map of pharmacies in ${areaName}`}
            className="z-0 h-[45vh] w-full overflow-hidden rounded-xl border bg-muted lg:sticky lg:top-20 lg:h-[calc(100vh-11rem)]"
          />
        </div>
      </div>
    </section>
  );
}
