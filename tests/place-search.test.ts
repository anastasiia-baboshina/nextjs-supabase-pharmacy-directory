import { describe, expect, it, vi } from "vitest";
import type { PlaceGeocoder } from "@/domain/ports";
import { shortLabel } from "@/services/nominatim";
import { searchNearPlace } from "@/services/search-service";

const geocoderOf = (matches: Awaited<ReturnType<PlaceGeocoder["search"]>>): PlaceGeocoder => ({ search: async () => matches });

describe("searchNearPlace", () => {
  it("uses the first match and labels the result", async () => {
    const nearest = vi.fn().mockResolvedValue([]);
    const res = await searchNearPlace("headingley", { repository: { nearest }, geocoder: geocoderOf([{ label: "Headingley, Leeds", location: { latitude: 53.82, longitude: -1.58 } }]) });
    expect(res).toMatchObject({ kind: "ok", label: "Headingley, Leeds" });
    expect(nearest).toHaveBeenCalledOnce();
  });

  it("reports an unknown place", async () => {
    const res = await searchNearPlace("zzzz", { repository: { nearest: vi.fn() }, geocoder: geocoderOf([]) });
    expect(res.kind).toBe("place_not_found");
  });

  it("reports a geocoder failure and calls reportError", async () => {
    const reportError = vi.fn();
    const geocoder: PlaceGeocoder = { search: async () => { throw new Error("down"); } };
    const res = await searchNearPlace("leeds", { repository: { nearest: vi.fn() }, geocoder, reportError });
    expect(res.kind).toBe("lookup_unavailable");
    expect(reportError).toHaveBeenCalledOnce();
  });

  it("rejects places outside England", async () => {
    const res = await searchNearPlace("paris", { repository: { nearest: vi.fn() }, geocoder: geocoderOf([{ label: "Paris", location: { latitude: 48.85, longitude: 2.35 } }]) });
    expect(res.kind).toBe("outside_england");
  });
});

describe("shortLabel", () => {
  it("drops country, merges house number and keeps three parts", () => {
    expect(shortLabel("10, Baker Street, Marylebone, London, Greater London, England, NW1 6XE, United Kingdom")).toBe("10 Baker Street, Marylebone, London");
  });
});
