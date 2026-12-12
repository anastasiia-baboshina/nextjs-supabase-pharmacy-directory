import { describe, expect, it } from "vitest";
import { googleMapsDirectionsUrl, googleMapsUrl } from "@/domain/maps";
import { formatRanges, isOpenNow, londonWallClock, parseWeeklyHours } from "@/domain/opening-hours";
import { matchOpeningHours, type Candidate, type OsmElement } from "@/enrichment/osm-hours";
import { pharmacyJsonLd } from "@/seo/structured-data";

const HOURS = "Mo-Fr 08:30-13:00,14:00-18:00; Sa 08:30-13:00; Su off";

describe("parseWeeklyHours", () => {
  it("builds a Monday-first weekly table", () => {
    const w = parseWeeklyHours(HOURS)!;
    expect(w.days.map((d) => d.day)[0]).toBe("Monday");
    expect(formatRanges(w.days[0]!.ranges)).toBe("08:30–13:00, 14:00–18:00");
    expect(formatRanges(w.days[5]!.ranges)).toBe("08:30–13:00");
    expect(formatRanges(w.days[6]!.ranges)).toBe("Closed");
  });
  it("handles 24/7 and overnight hours", () => {
    expect(formatRanges(parseWeeklyHours("24/7")!.days[2]!.ranges)).toBe("00:00–24:00");
    const night = parseWeeklyHours("Mo 22:00-02:00")!;
    expect(formatRanges(night.days[0]!.ranges)).toBe("22:00–24:00");
    expect(formatRanges(night.days[1]!.ranges)).toBe("00:00–02:00");
  });
  it("returns null for garbage or all-closed values", () => {
    expect(parseWeeklyHours("call us")).toBeNull();
    expect(parseWeeklyHours("off")).toBeNull();
  });
});

describe("isOpenNow (London time, independent of server time zone)", () => {
  it("is open Monday 10:00 and closed Monday 13:30 and on Sunday", () => {
    expect(isOpenNow(HOURS, new Date("2026-01-05T10:00:00Z"))).toBe(true); // GMT
    expect(isOpenNow(HOURS, new Date("2026-01-05T13:30:00Z"))).toBe(false);
    expect(isOpenNow(HOURS, new Date("2026-01-11T10:00:00Z"))).toBe(false);
  });
  it("respects British Summer Time", () => {
    // 17:30 UTC in July is 18:30 in London: already closed. 16:30 UTC is 17:30 London: open.
    expect(isOpenNow(HOURS, new Date("2026-07-06T17:30:00Z"))).toBe(false);
    expect(isOpenNow(HOURS, new Date("2026-07-06T16:30:00Z"))).toBe(true);
    expect(londonWallClock(new Date("2026-07-06T16:30:00Z")).getHours()).toBe(17);
  });
  it("returns null when the string cannot be parsed", () => {
    expect(isOpenNow("nonsense", new Date())).toBeNull();
  });
});

describe("OSM matching", () => {
  const candidates: Candidate[] = [
    { odsCode: "A1", name: "Boots", latitude: 53.4818, longitude: -2.2373 },
    { odsCode: "A2", name: "Superdrug Pharmacy", latitude: 53.4821, longitude: -2.2375 },
    { odsCode: "A3", name: "Far Away Chemist", latitude: 51.5, longitude: -0.12 },
  ];
  const el = (id: number, name: string | undefined, lat: number, lon: number, oh = HOURS): OsmElement => ({
    type: "node", id, lat, lon, tags: { amenity: "pharmacy", ...(name ? { name } : {}), opening_hours: oh },
  });

  it("matches by proximity AND name, ignoring look-alikes", () => {
    const m = matchOpeningHours(
      [
        el(1, "Boots Pharmacy", 53.48182, -2.23732), // same shop
        el(2, "Lloyds Pharmacy", 53.48212, -2.23752), // next door, different name: must not match Superdrug
        el(3, "Far Away", 53.7, -1.0), // right name but 100+ km away
        el(4, undefined, 53.4818, -2.2373), // unnamed: too risky
        el(5, "Boots", 53.4818, -2.2373, "call for hours"), // unparseable hours
      ],
      candidates,
    );
    expect([...m.keys()]).toEqual(["A1"]);
    expect(m.get("A1")).toMatchObject({ osmRef: "node/1", openingHours: HOURS });
  });

  it("keeps the closest of several OSM matches", () => {
    const m = matchOpeningHours([el(1, "Boots", 53.4825, -2.2373), el(2, "Boots", 53.48181, -2.23731)], candidates);
    expect(m.get("A1")?.osmRef).toBe("node/2");
  });
});

describe("Google Maps links and JSON-LD hours", () => {
  const p = { name: "Boots", addressLine1: "11-13 Piccadilly", addressLine2: "", town: "Manchester", county: "", postcode: "M1 1LY" };
  it("builds plain URLs without an API key", () => {
    const u = new URL(googleMapsUrl(p));
    expect(u.origin + u.pathname).toBe("https://www.google.com/maps/search/");
    expect(u.searchParams.get("query")).toBe("Boots, 11-13 Piccadilly, Manchester, M1 1LY");
    expect(new URL(googleMapsDirectionsUrl(p)).searchParams.get("destination")).toContain("M1 1LY");
  });
  it("emits openingHoursSpecification", () => {
    const ld = pharmacyJsonLd(
      { id: "1", odsCode: "X", slug: "x", ...p, phone: null, areaSlug: "m", latitude: 1, longitude: 2, openingHours: HOURS },
      "https://example.com",
    ) as { openingHoursSpecification?: { dayOfWeek: string; opens: string; closes: string }[] };
    expect(ld.openingHoursSpecification).toContainEqual({
      "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "08:30", closes: "13:00",
    });
    expect(ld.openingHoursSpecification).toHaveLength(11);
  });
});
