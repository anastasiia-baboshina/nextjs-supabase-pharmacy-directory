import { describe, expect, it, vi } from "vitest";
import type { Pharmacy } from "@/domain/pharmacy";
import { areaViewport, searchInBounds } from "@/services/map-search";

const ph = (id: string, latitude: number, longitude: number, openingHours: string | null = null): Pharmacy => ({
  id, odsCode: id, slug: id, name: id, addressLine1: "", addressLine2: "", town: "T", county: "", postcode: "", phone: null,
  areaSlug: "t", latitude, longitude, openingHours,
});
const view = { south: 53.4, west: -2.3, north: 53.5, east: -2.2 };
const repo = (rows: Pharmacy[]) => ({ inBounds: vi.fn(async () => rows) });
// A Wednesday at noon: "Mo-Fr 09:00-17:00" is open, "Mo-Fr 18:00-20:00" is not.
const NOON = new Date("2026-01-07T12:00:00Z");

describe("searchInBounds", () => {
  it("rejects garbage and inverted rectangles", async () => {
    for (const b of [{ ...view, south: Number.NaN }, { ...view, south: 54 }, { ...view, north: 91 }]) {
      expect((await searchInBounds(b, { repository: repo([]) })).kind).toBe("invalid");
    }
  });

  it("asks to zoom in when the view is too wide, without touching the database", async () => {
    const r = repo([]);
    expect((await searchInBounds({ south: 50, north: 55, west: -3, east: 0 }, { repository: r })).kind).toBe("too_wide");
    expect(r.inBounds).not.toHaveBeenCalled();
  });

  it("returns the pins nearest to the middle of the view first", async () => {
    const out = await searchInBounds(view, { repository: repo([ph("far", 53.49, -2.21), ph("mid", 53.45, -2.25), ph("near", 53.451, -2.251)]) });
    expect(out.kind === "ok" && out.items.map((i) => i.pharmacy.id)).toEqual(["mid", "near", "far"]);
  });

  it("keeps only pharmacies open now when asked, and asks the repository for ones with hours", async () => {
    const r = repo([ph("open", 53.45, -2.25, "Mo-Fr 09:00-17:00"), ph("shut", 53.45, -2.25, "Mo-Fr 18:00-20:00"), ph("unknown", 53.45, -2.25)]);
    const out = await searchInBounds(view, { repository: r }, { openNow: true, now: NOON });
    expect(out.kind === "ok" && out.items.map((i) => i.pharmacy.id)).toEqual(["open"]);
    expect(r.inBounds).toHaveBeenCalledWith(view, expect.objectContaining({ onlyWithHours: true }));
  });

  it("caps the result and says there is more", async () => {
    const rows = Array.from({ length: 120 }, (_, i) => ph(`p${i}`, 53.45 + i * 0.0001, -2.25));
    const out = await searchInBounds(view, { repository: repo(rows) });
    expect(out.kind === "ok" && out.items.length).toBe(80);
    expect(out.kind === "ok" && out.truncated).toBe(true);
  });
});

describe("areaViewport", () => {
  it("is null for an area with no coordinates", async () => {
    expect(await areaViewport("x", { listAreaPoints: async () => [] })).toBeNull();
  });

  it("centres on the middle of the town and is not dragged by a far-away outlier", async () => {
    const town = Array.from({ length: 30 }, (_, i) => ({ latitude: 53.48 + (i % 5) * 0.002, longitude: -2.24 + Math.floor(i / 5) * 0.002 }));
    const b = (await areaViewport("x", { listAreaPoints: async () => [...town, { latitude: 54.5, longitude: -1.0 }] }))!;
    expect(b.north - b.south).toBeLessThan(0.05);
    expect((b.north + b.south) / 2).toBeCloseTo(53.484, 1);
  });
});
