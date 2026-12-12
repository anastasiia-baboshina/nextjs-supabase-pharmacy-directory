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
export function ZonePicker() {
  const el = useRef<HTMLDivElement>(null);
  const api = useRef<{ start: () => void; clear: () => void } | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [zone, setZone] = useState<Bounds | null>(null);

  useEffect(() => {
    let cancelled = false;
    let cleanup = () => undefined as void;
    void (async () => {
      const L = await import("leaflet");
      if (cancelled || !el.current) return;
      const map = L.map(el.current, { scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      map.fitBounds([
        [ENGLAND_BOUNDS.south, ENGLAND_BOUNDS.west],
        [ENGLAND_BOUNDS.north, ENGLAND_BOUNDS.east],
      ]);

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
      };
      cleanup = () => map.remove();
    })();
    return () => {
      cancelled = true;
      api.current = null;
      cleanup();
    };
  }, []);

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
                : "Zoom in, press Select zone and drag a rectangle."}
        </p>
        {zone && !tooBig && !tooSmall && (
          <Link href={zoneHref(zone)} className={buttonVariants({ size: "sm" })}>
            Show pharmacies in this zone
          </Link>
        )}
      </div>
      <div ref={el} className="h-80 w-full sm:h-96" role="application" aria-label="Map for selecting a zone" />
    </div>
  );
}
