import { describe, expect, it } from "vitest";
import { createPharmacyRepository } from "@/data/pharmacy-repository";
import type { TypedSupabase } from "@/data/clients";
import type { NearestPharmacyRow } from "@/data/database.types";

const row = (ods: string, d: number): NearestPharmacyRow => ({
  id: ods, ods_code: ods, slug: `p-${ods}`, name: ods, address_line1: "", address_line2: "", town: "", county: "",
  postcode: "M1 1AE", phone: null, area_slug: "manchester", latitude: 53, longitude: -2, opening_hours: null, distance_m: d,
});

describe("repository.nearest", () => {
  it("calls the PostGIS function with the right arguments and returns domain objects sorted by distance", async () => {
    let args: unknown;
    const db = {
      rpc: async (fn: string, a: unknown) => {
        args = { fn, a };
        return { data: [row("C", 2500), row("A", 90), row("B", 1200)], error: null };
      },
    } as unknown as TypedSupabase;

    const out = await createPharmacyRepository(db).nearest(
      { latitude: 53.48, longitude: -2.24 },
      { radiusMetres: 8000, limit: 10 },
    );
    expect(args).toEqual({
      fn: "nearest_pharmacies",
      a: { p_lat: 53.48, p_lng: -2.24, p_max_distance_m: 8000, p_limit: 10, p_only_with_hours: false },
    });
    expect(out.map((p) => [p.odsCode, p.distanceMetres])).toEqual([["A", 90], ["B", 1200], ["C", 2500]]);
    expect(out[0]).toHaveProperty("areaSlug", "manchester"); // snake_case never leaks out of the data layer
  });

  it("surfaces database errors", async () => {
    const db = { rpc: async () => ({ data: null, error: { message: "permission denied" } }) } as unknown as TypedSupabase;
    await expect(
      createPharmacyRepository(db).nearest({ latitude: 0, longitude: 0 }, { radiusMetres: 1, limit: 1 }),
    ).rejects.toThrow(/permission denied/);
  });
});
