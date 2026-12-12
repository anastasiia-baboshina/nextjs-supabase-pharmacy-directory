"use client";

import { MapPin, Search } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select } from "./ui/select";
import { SwitchField } from "./ui/switch-field";

export const RADIUS_OPTIONS_MILES = [1, 3, 5, 10] as const;

export interface SearchFormProps {
  defaultValue?: string;
  radiusMiles?: number;
  onlyWithHours?: boolean;
  openNow?: boolean;
  /** Show the filters row (hidden on the home page to keep it simple). */
  showFilters?: boolean;
}

/** A plain GET form: works without JavaScript, and results stay linkable. */
export function SearchForm({ defaultValue = "", radiusMiles = 5, onlyWithHours = false, openNow = false, showFilters = true }: SearchFormProps) {
  return (
    <form action="/search" method="get" role="search" className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Label htmlFor="postcode" className="sr-only">
            UK postcode
          </Label>
          <MapPin aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="postcode"
            name="postcode"
            defaultValue={defaultValue}
            placeholder="Your postcode, e.g. M1 1AE"
            autoComplete="postal-code"
            enterKeyHint="search"
            className="h-12 pl-9 text-base"
            required
          />
        </div>
        <Button type="submit" size="lg">
          <Search /> Find pharmacies
        </Button>
      </div>
      {showFilters && (
        /* Filters apply immediately: changing one re-runs the search (only when there is a postcode to search for). */
        <div
          className="flex flex-wrap items-center gap-x-6 gap-y-3"
          onChange={(e) => {
            const form = e.currentTarget.closest("form");
            if (form && (form.elements.namedItem("postcode") as HTMLInputElement | null)?.value.trim()) form.requestSubmit();
          }}
        >
          <SwitchField name="open" value="1" defaultChecked={openNow} label="Open now" />
          <SwitchField name="hours" value="1" defaultChecked={onlyWithHours} label="Opening hours known" />
          <div className="flex items-center gap-2 text-sm">
            <Label htmlFor="radius" className="text-muted-foreground">
              Within
            </Label>
            <Select id="radius" name="radius" defaultValue={String(radiusMiles)} className="h-9 w-28">
              {RADIUS_OPTIONS_MILES.map((m) => (
                <option key={m} value={m}>
                  {m} {m === 1 ? "mile" : "miles"}
                </option>
              ))}
            </Select>
          </div>
        </div>
      )}
    </form>
  );
}
