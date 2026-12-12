"use client";

import { LoaderCircle, LocateFixed, MapPin, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { SwitchField } from "./ui/switch-field";

export const RADIUS_OPTIONS_MILES = [1, 3, 5, 10] as const;

export interface SearchFormProps {
  defaultValue?: string;
  radiusMiles?: number;
  onlyWithHours?: boolean;
  openNow?: boolean;
  /** Set when the results are for "Use my location": kept in the URL when a filter changes. */
  location?: { lat: string; lng: string };
  /** Show the filters row (hidden on the home page to keep it simple). */
  showFilters?: boolean;
  /** Larger input for the landing page. */
  large?: boolean;
}

/** A plain GET form: works without JavaScript, and results stay linkable. */
export function SearchForm({ defaultValue = "", radiusMiles = 5, onlyWithHours = false, openNow = false, showFilters = true, large = false, location }: SearchFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [radius, setRadius] = useState(String(radiusMiles));
  const [text, setText] = useState(defaultValue);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Autocomplete through our own endpoints (debounced): postcodes while it still looks like a postcode, otherwise
  // towns and streets. Failing quietly is fine, it is only a nicety.
  useEffect(() => {
    const q = text.trim();
    const looksLikePostcode = /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s?\d?[A-Za-z]{0,2}$/.test(q);
    if (q.length < 2 || (!looksLikePostcode && q.length < 3)) return setSuggestions([]);
    const ctrl = new AbortController();
    const t = setTimeout(
      () => {
        fetch(`/api/${looksLikePostcode ? "postcode-suggest" : "place-suggest"}?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
          .then((r) => r.json() as Promise<{ suggestions?: string[] }>)
          .then((d) => setSuggestions(d.suggestions ?? []))
          .catch(() => undefined);
      },
      looksLikePostcode ? 200 : 450,
    );
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [text]);

  function locateMe(form: HTMLFormElement | null) {
    setLocationError(null);
    if (!("geolocation" in navigator)) return setLocationError("Your browser can't share its location. Type a postcode, town or address instead.");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const params = new URLSearchParams({ lat: pos.coords.latitude.toFixed(5), lng: pos.coords.longitude.toFixed(5) });
        if (form) {
          const data = new FormData(form);
          for (const key of ["open", "hours", "radius"]) {
            const v = data.get(key);
            if (typeof v === "string" && v) params.set(key, v);
          }
        }
        router.push(`/search?${params}`);
      },
      (err) => {
        setLocating(false);
        setLocationError(
          err.code === err.PERMISSION_DENIED
            ? "Location is blocked for this site. Allow it in your browser settings, or type a postcode, town or address."
            : "We couldn't get your location. Type a postcode, town or address instead.",
        );
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  }

  return (
    <form ref={formRef} action="/search" method="get" role="search" onSubmit={() => setSubmitting(true)} className="flex flex-col gap-4">
      {location && (
        <>
          <input type="hidden" name="lat" value={location.lat} />
          <input type="hidden" name="lng" value={location.lng} />
        </>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Label htmlFor="q" className="sr-only">
            Postcode, town or address
          </Label>
          <MapPin aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="q"
            name="q"
            value={text}
            onChange={(e) => setText(e.target.value)}
            list="postcode-suggestions"
            spellCheck={false}
                        placeholder="Postcode, town or address"
            autoComplete="off"
            enterKeyHint="search"
            className={large ? "h-14 pl-10 text-lg" : "h-12 pl-9 text-base"}
            required={!location}
          />
        </div>
        <Button type="submit" size="lg" disabled={submitting} className={large ? "h-14 px-7 text-base" : undefined}>
          {submitting ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <Search />}
          {submitting ? "Searching…" : "Find pharmacies"}
        </Button>
      </div>
      <datalist id="postcode-suggestions">
        {suggestions.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" size="sm" disabled={locating} onClick={(e) => locateMe(e.currentTarget.form)}>
          {locating ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <LocateFixed />}
          {locating ? "Finding you…" : "Use my location"}
        </Button>
        {locationError && (
          <p role="status" className="rounded-md bg-warning-soft px-2 py-1 text-sm text-warning">
            {locationError}
          </p>
        )}
      </div>
      {showFilters && (
        /* Filters apply immediately: changing one re-runs the search (only when there is a postcode or a location to search from). */
        <div
          className="flex flex-wrap items-center gap-x-6 gap-y-3"
          onChange={(e) => {
            const form = e.currentTarget.closest("form");
            if (form && (location || (form.elements.namedItem("q") as HTMLInputElement | null)?.value.trim())) form.requestSubmit();
          }}
        >
          <SwitchField name="open" value="1" defaultChecked={openNow} label="Open now" />
          <SwitchField name="hours" value="1" defaultChecked={onlyWithHours} label="Opening hours known" />
          <div className="flex items-center gap-2 text-sm">
            <Label htmlFor="radius" className="text-muted-foreground">
              Within
            </Label>
            {/* Radix Select is not a native form control, so a hidden input carries the value (works without JS too). */}
            <input type="hidden" name="radius" value={radius} />
            <Select
              value={radius}
              onValueChange={(v) => {
                setRadius(v);
                // Wait one tick so the hidden input holds the new value, then re-run the search.
                setTimeout(() => {
                  const f = formRef.current;
                  if (f && (location || (f.elements.namedItem("q") as HTMLInputElement | null)?.value.trim())) f.requestSubmit();
                }, 0);
              }}
            >
              <SelectTrigger id="radius" className="h-9 w-28" aria-label="Search distance">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RADIUS_OPTIONS_MILES.map((m) => (
                  <SelectItem key={m} value={String(m)}>
                    {m} {m === 1 ? "mile" : "miles"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </form>
  );
}
