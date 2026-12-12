"use client";

import "leaflet/dist/leaflet.css";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Bounds } from "@/domain/pharmacy";
import { formatAddress } from "@/domain/format";
import type { BoundsSearchResult, MapItem } from "@/services/map-search";
import { CROSS_SVG } from "./pharmacy-map";
import { PharmacyCross } from "./ui/pharmacy-cross";
import { GoogleMapsLogo, OpenStreetMapLogo } from "./ui/brand-logos";
import { cn } from "@/lib/utils";
import { Crosshair, LocateFixed, Phone } from "lucide-react";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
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

  const [provider, setProvider] = useState<"osm" | "google">("osm");
  useEffect(() => {
    const saved = localStorage.getItem("map-provider");
    if (saved === "osm" || saved === "google") setProvider(saved);
  }, []);
  function chooseProvider(p: "osm" | "google") {
    setProvider(p);
    localStorage.setItem("map-provider", p);
  }
  const centre = { lat: (initialBounds.south + initialBounds.north) / 2, lng: (initialBounds.west + initialBounds.east) / 2 };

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

  // Create the Leaflet map while OpenStreetMap is selected (it is removed when Google is shown, and rebuilt on return).
  useEffect(() => {
    if (provider !== "osm") return;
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
  }, [initialBounds, load, provider]);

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
      const size = lit ? 34 : 24;
      const icon = L.divIcon({
        html: CROSS_SVG(lit ? "size-[34px] text-cross" : "size-6 text-muted-foreground", lit),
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
    <section aria-labelledby="explorer-heading" className="mt-6 xl:-mx-24">
      <h2 id="explorer-heading" className="sr-only">
        Pharmacies in {areaName} on the map
      </h2>
      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="relative flex flex-wrap items-center gap-x-6 gap-y-2 border-b px-4 py-3">
          {status === "loading" && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 animate-pulse bg-primary motion-reduce:animate-none" />}
          <SwitchField label="Open now" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} />
          <SwitchField label="Opening hours known" checked={hoursOnly} onChange={(e) => setHoursOnly(e.target.checked)} />
          <p role="status" aria-live="polite" className="text-sm text-muted-foreground sm:ml-auto">
            {provider === "osm" ? message : "Google shows its own pharmacies. Switch to OpenStreetMap for filters and the list."}
          </p>
          <div role="radiogroup" aria-label="Map provider" className="inline-flex rounded-lg border bg-muted p-0.5">
            {([["osm", "OpenStreetMap", OpenStreetMapLogo], ["google", "Google Maps", GoogleMapsLogo]] as const).map(([id, label, Logo]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={provider === id}
                onClick={() => chooseProvider(id)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  provider === id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Logo className="size-4" />
                {label}
              </button>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={recentre}>
            <LocateFixed /> {areaName} centre
          </Button>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] lg:h-[calc(100vh-13rem)] lg:min-h-[32rem] lg:grid-cols-[22rem_minmax(0,1fr)]">
          <ul className="order-2 max-h-[60vh] divide-y overflow-y-auto lg:order-1 lg:max-h-none lg:border-r" aria-label="Pharmacies in the visible map area">
            {status === "loading" &&
              items.length === 0 &&
              Array.from({ length: 6 }, (_, i) => (
                <li key={`sk-${i}`} aria-hidden="true" className="flex items-center gap-3 px-3 py-3">
                  <Skeleton className="size-5 rounded-sm" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                </li>
              ))}
            {items.map(({ pharmacy: p, openNow }) => {
              const hasPoint = p.latitude !== null && p.longitude !== null;
              return (
                <li key={p.id} className="flex items-center gap-3 px-3 py-2.5 hover:bg-accent/50">
                  <PharmacyCross lit={openNow === true} className="size-5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <a href={`/pharmacy/${p.slug}`} className="block truncate text-sm font-semibold hover:underline">
                      {p.name}
                    </a>
                    <p className="truncate text-xs text-muted-foreground">{formatAddress(p)}</p>
                    <p className={openNow === true ? "text-xs font-medium text-success" : "text-xs text-muted-foreground"}>
                      {openNow === true ? "Open now" : openNow === false ? "Closed now" : "Hours not listed"}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    {hasPoint && (
                      <IconAction label={`Show ${p.name} on map`} onClick={() => showOnMap(p.id, p.latitude!, p.longitude!)}>
                        <Crosshair />
                      </IconAction>
                    )}
                    {p.phone && (
                      <IconAction label={`Call ${p.name}`} href={`tel:${p.phone.replace(/\s/g, "")}`}>
                        <Phone />
                      </IconAction>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="order-1 h-[50vh] lg:order-2 lg:h-full">
            {provider === "osm" && (
              <div ref={mapEl} role="region" aria-label={`Map of pharmacies in ${areaName}`} className="z-0 h-full w-full bg-muted" />
            )}
            {provider === "google" && (
              <iframe
                title={`Google Map of pharmacies in ${areaName}`}
                src={`https://www.google.com/maps?q=pharmacy&ll=${centre.lat},${centre.lng}&z=14&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full bg-muted"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function IconAction({ label, onClick, href, children }: { label: string; onClick?: () => void; href?: string; children: React.ReactNode }) {
  const cls = "inline-flex size-9 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/40 outline-none [&_svg]:size-4";
  return href ? (
    <a href={href} aria-label={label} title={label} className={cls}>
      {children}
    </a>
  ) : (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={cls}>
      {children}
    </button>
  );
}
