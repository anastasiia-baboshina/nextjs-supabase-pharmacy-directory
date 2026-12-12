import { describe, expect, it } from "vitest";
import { REGIONS, regionAt, regionsByArea } from "@/geo/regions";

const at = (latitude: number, longitude: number) => regionAt({ latitude, longitude })?.slug ?? null;

describe("England regions", () => {
  it("has the nine regions", () => {
    expect(REGIONS.map((r) => r.slug).sort()).toEqual(
      ["east-midlands", "east-of-england", "london", "north-east", "north-west", "south-east", "south-west", "west-midlands", "yorkshire-and-the-humber"].sort(),
    );
  });

  it.each([
    ["London", 51.5074, -0.1278, "london"],
    ["Manchester", 53.4808, -2.2426, "north-west"],
    ["Leeds", 53.8008, -1.5491, "yorkshire-and-the-humber"],
    ["Newcastle", 54.9783, -1.6178, "north-east"],
    ["Birmingham", 52.4862, -1.8904, "west-midlands"],
    ["Nottingham", 52.9548, -1.1581, "east-midlands"],
    ["Norwich", 52.6309, 1.2974, "east-of-england"],
    ["Brighton", 50.8225, -0.1372, "south-east"],
    ["Plymouth", 50.3755, -4.1427, "south-west"],
  ])("places %s", (_n, lat, lng, slug) => {
    expect(at(lat, lng)).toBe(slug);
  });

  it("finds nothing outside England", () => {
    expect(at(55.9533, -3.1883)).toBeNull(); // Edinburgh
    expect(at(51.4816, -3.1791)).toBeNull(); // Cardiff
    expect(at(48.8566, 2.3522)).toBeNull(); // Paris
  });

  it("assigns each area by the middle of its pharmacies", () => {
    const m = regionsByArea([
      { latitude: 53.48, longitude: -2.24, areaSlug: "manchester" },
      { latitude: 53.49, longitude: -2.25, areaSlug: "manchester" },
      { latitude: 53.47, longitude: -2.23, areaSlug: "manchester" },
      { latitude: 55.95, longitude: -3.19, areaSlug: "edinburgh" },
    ]);
    expect(m.get("manchester")).toBe("north-west");
    expect(m.has("edinburgh")).toBe(false);
  });
});
