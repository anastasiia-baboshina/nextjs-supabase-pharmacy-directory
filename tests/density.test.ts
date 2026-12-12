import { describe, expect, it } from "vitest";
import { binPoints, medianCentre } from "@/services/density";

describe("binPoints", () => {
  it("groups nearby pharmacies into one cell and counts them", () => {
    const cells = binPoints([
      { latitude: 51.5, longitude: -0.12 },
      { latitude: 51.5005, longitude: -0.1205 },
      { latitude: 53.48, longitude: -2.24 },
    ]);
    expect(cells).toHaveLength(2);
    expect(cells.map((c) => c.count).sort()).toEqual([1, 2]);
  });

  it("drops points outside England's bounding box", () => {
    expect(binPoints([{ latitude: 48, longitude: 2 }, { latitude: 60, longitude: -1 }])).toEqual([]);
  });
});

describe("medianCentre", () => {
  it("is null for no points and ignores an outlier", () => {
    expect(medianCentre([])).toBeNull();
    const c = medianCentre([
      { latitude: 53.48, longitude: -2.24 },
      { latitude: 53.49, longitude: -2.25 },
      { latitude: 53.47, longitude: -2.23 },
      { latitude: 55.9, longitude: -1.0 },
    ])!;
    expect(c.latitude).toBeLessThan(53.6);
  });
});
