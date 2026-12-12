"use client";

import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BoxSelect, Eraser } from "lucide-react";
import type { Bounds } from "@/domain/pharmacy";
import { MAX_LAT_SPAN, MAX_LNG_SPAN } from "@/domain/geo-limits";
import { ENGLAND_BOUNDS } from "@/services/density";
import { Button, buttonVariants } from "./ui/button";

/** Link to the zone page for a rectangle (4 decimals is about 10 m). */
export function zoneHref(b: Bounds): string {
  const f = (n: number) => n.toFixed(4);
  return `/zone?south=${f(b.south)}&west=${f(b.west)}&north=${f(b.north)}&east=${f(b.east)}`;
}

/**
 * Pick a zone on the map: press "Select zone", drag a rectangle, then open the pharmacies inside it.
 * Dragging the map and zooming work as usual while not selecting.
 */
export function ZonePicker({ selectedRegion, onSelectRegion }: { selectedRegion: string | null; onSelectRegion: (slug: string | null) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const api = useRef<{ start: () => void; clear: () => void; highlight: (slug: string | null) => void } | null>(null);
  const onSelect = useRef(onSelectRegion);
  onSelect.current = onSelectRegion;
  const [drawing, setDrawing] = useState(false);
  const [zone, setZone] = useState<Bounds | null>(null);

  useEffect(() => {
    let cancelled = false;
    let cleanup = () => undefined as void;
    void (async () => {
      const L = await import("leaflet");
      if (cancelled || !el.current) return;
      const edge = { south: ENGLAND_BOUNDS.south - 0.6, north: ENGLAND_BOUNDS.north + 0.6, west: ENGLAND_BOUNDS.west - 1, east: ENGLAND_BOUNDS.east + 1 };
      const map = L.map(el.current, {
        scrollWheelZoom: false,
        minZoom: 5,
        zoomSnap: 0.25,
        maxBounds: [[edge.south, edge.west], [edge.north, edge.east]],
        maxBoundsViscosity: 0.9,
      });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      map.fitBounds([
        [ENGLAND_BOUNDS.south, ENGLAND_BOUNDS.west],
        [ENGLAND_BOUNDS.north, ENGLAND_BOUNDS.east],
      ]);

      // Everything outside England is greyed out: a world-sized polygon with every region as a hole (even-odd fill).
      const { REGIONS } = await import("@/geo/regions");
      if (cancelled) return map.remove();
      const css = getComputedStyle(document.documentElement);
      const token = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
      const flip = (ring: [number, number][]) => ring.map(([lng, lat]) => [lat, lng] as [number, number]);
      const world: [number, number][] = [[-89, -179], [-89, 179], [89, 179], [89, -179]];
      const holes = REGIONS.flatMap((r) => r.polygons.flatMap((p) => p.map(flip)));
      L.polygon([world, ...holes], { stroke: false, fillColor: token("--muted", "gray"), fillOpacity: 0.92, interactive: false }).addTo(map);

      const primary = token("--primary", "currentColor");
      const base = { color: primary, weight: 1, opacity: 0.55, fillColor: primary, fillOpacity: 0.04 };
      const layers = new Map<string, import("leaflet").Polygon>();
      let selected: string | null = null;
      let ignoreClick = false;
      const paint = () => {
        for (const [slug, layer] of layers) layer.setStyle(slug === selected ? { weight: 2.5, opacity: 1, fillOpacity: 0.22 } : base);
      };
      for (const r of REGIONS) {
        const layer = L.polygon(r.polygons.map((p) => p.map(flip)), { ...base, className: "cursor-pointer" }).addTo(map);
        layer.bindTooltip(r.name, { sticky: true });
        layer.on("mouseover", () => !active && slug_ne(r.slug) && layer.setStyle({ fillOpacity: 0.14, weight: 2 }));
        layer.on("mouseout", () => paint());
        layer.on("click", () => {
          if (active || ignoreClick) return;
          onSelect.current(r.slug === selected ? null : r.slug);
        });
        layers.set(r.slug, layer);
      }
      const slug_ne = (slug: string) => slug !== selected;

      let rect: import("leaflet").Rectangle | null = null;
      let origin: import("leaflet").LatLng | null = null;
      let active = false;
      const draw = (a: import("leaflet").LatLng, b: import("leaflet").LatLng) => {
        const bounds = L.latLngBounds(a, b);
        if (rect) rect.setBounds(bounds);
        else rect = L.rectangle(bounds, { color: getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() || "currentColor", weight: 2, fillOpacity: 0.15 }).addTo(map);
        return bounds;
      };
      const finish = () => {
        active = false;
        origin = null;
        ignoreClick = true;
        setTimeout(() => (ignoreClick = false), 0);
        map.dragging.enable();
        el.current?.classList.remove("cursor-crosshair");
        setDrawing(false);
      };
      map.on("mousedown", (e) => {
        if (!active) return;
        origin = e.latlng;
        draw(origin, origin);
      });
      map.on("mousemove", (e) => {
        if (active && origin) draw(origin, e.latlng);
      });
      map.on("mouseup", (e) => {
        if (!active || !origin) return;
        const b = draw(origin, e.latlng);
        setZone({ south: b.getSouth(), west: b.getWest(), north: b.getNorth(), east: b.getEast() });
        finish();
      });
      api.current = {
        start() {
          rect?.remove();
          rect = null;
          setZone(null);
          active = true;
          map.dragging.disable();
          el.current?.classList.add("cursor-crosshair");
          setDrawing(true);
        },
        clear() {
          rect?.remove();
          rect = null;
          setZone(null);
        },
        highlight(slug) {
          selected = slug;
          paint();
          const layer = slug ? layers.get(slug) : null;
          if (layer) map.fitBounds(layer.getBounds(), { padding: [20, 20] });
          else if (!slug) map.fitBounds([[ENGLAND_BOUNDS.south, ENGLAND_BOUNDS.west], [ENGLAND_BOUNDS.north, ENGLAND_BOUNDS.east]]);
        },
      };
      cleanup = () => map.remove();
    })();
    return () => {
      cancelled = true;
      api.current = null;
      cleanup();
    };
  }, []);

  useEffect(() => {
    api.current?.highlight(selectedRegion);
  }, [selectedRegion]);

  const tooBig = zone ? zone.north - zone.south > MAX_LAT_SPAN || zone.east - zone.west > MAX_LNG_SPAN : false;
  const tooSmall = zone ? zone.north - zone.south < 0.002 || zone.east - zone.west < 0.002 : false;

  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <div className="flex flex-wrap items-center gap-2 border-b p-3">
        <Button type="button" size="sm" variant={drawing ? "default" : "outline"} onClick={() => api.current?.start()}>
          <BoxSelect aria-hidden="true" />
          {drawing ? "Drag on the map…" : "Select zone"}
        </Button>
        {zone && (
          <Button type="button" size="sm" variant="ghost" onClick={() => api.current?.clear()}>
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        )}
        <p role="status" className="ml-auto text-sm text-muted-foreground">
          {tooBig
            ? "Zone is too large. Draw a smaller one or zoom in first."
            : tooSmall
              ? "Zone is too small."
              : zone
                ? "Zone selected."
                : "Click a region, or press Select zone and drag a rectangle."}
        </p>
        {zone && !tooBig && !tooSmall && (
          <Link href={zoneHref(zone)} className={buttonVariants({ size: "sm" })}>
            Show pharmacies in this zone
          </Link>
        )}
      </div>
      <div ref={el} className="h-96 w-full sm:h-[34rem]" role="application" aria-label="Map for selecting a zone" />
    </div>
  );
}
