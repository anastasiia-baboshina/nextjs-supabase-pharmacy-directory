/**
 * Runs against a real Postgres+PostGIS behind PostgREST (local `supabase start` or dev/docker-compose.yml).
 * Skipped unless RUN_DB_TESTS=1 and the Supabase env vars (incl. the service-role key) are set:
 *   RUN_DB_TESTS=1 npx vitest run tests/db-integration.test.ts
 * It checks the things unit tests cannot: PostGIS distance ordering vs. an independent haversine,
 * and that Row Level Security really blocks writes for the public (anon) key.
 */
import { describe, expect, it } from "vitest";
import { createAdminClient, createPublicClient } from "@/data/clients";
import { createPharmacyRepository } from "@/data/pharmacy-repository";
import { createSupabaseWriter } from "@/importer/supabase-writer";
import { runImport } from "@/importer/run-import";
import { readAdminSupabaseEnv, readPublicSupabaseEnv } from "@/config/env";

const enabled = process.env.RUN_DB_TESTS === "1";

function haversine(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const R = 6371008.8, rad = Math.PI / 180;
  const dLat = (b.latitude - a.latitude) * rad, dLon = (b.longitude - a.longitude) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

describe.skipIf(!enabled)("database (RLS + PostGIS)", () => {
  const admin = () => createAdminClient(readAdminSupabaseEnv());
  const anon = () => createPublicClient(readPublicSupabaseEnv());
  // Fixtures sit on the Isle of Man, where the England dataset has no pharmacies,
  // so the test also works against a fully imported database.
  const centre = { latitude: 54.15, longitude: -4.48 };

  it("seeds fixture rows through the real importer, twice, with no duplicates", async () => {
    const csv =
      "ods_code,name,address_line1,address_line2,town,county,postcode,phone,last_changed\n" +
      "TST01,TEST NEAR,1 A ST,,LONDON,,SW1A 1AA,,2024-01-01\n" +
      "TST02,TEST MID,2 B ST,,LONDON,,E1 6AN,,2024-01-01\n" +
      "TST03,TEST FAR,3 C ST,,LONDON,,N1 9GU,,2024-01-01\n";
    const coords: Record<string, { latitude: number; longitude: number }> = {
      "SW1A 1AA": { latitude: 54.1505, longitude: -4.4805 },
      "E1 6AN": { latitude: 54.1560, longitude: -4.4700 },
      "N1 9GU": { latitude: 54.1700, longitude: -4.4500 },
    };
    const geocoder = { geocode: async (ps: string[]) => new Map(ps.map((p) => [p, coords[p] ?? null])) };
    const writer = createSupabaseWriter(admin());
    await runImport({ csvText: csv, source: "int-test", writer, geocoder });
    await runImport({ csvText: csv, source: "int-test", writer, geocoder });
    const { data, error } = await admin().from("pharmacies").select("ods_code").like("ods_code", "TST%");
    expect(error).toBeNull();
    expect(data).toHaveLength(3);
  });

  it("returns nearest pharmacies ordered by distance, matching haversine within 0.5%", async () => {
    const out = await createPharmacyRepository(anon()).nearest(centre, { radiusMetres: 20_000, limit: 50 });
    const mine = out.filter((p) => p.odsCode.startsWith("TST"));
    expect(mine.length).toBe(3);
    const ds = out.map((p) => p.distanceMetres);
    expect(ds).toEqual([...ds].sort((a, b) => a - b));
    for (const p of mine) {
      const expected = haversine(centre, { latitude: p.latitude!, longitude: p.longitude! });
      expect(Math.abs(p.distanceMetres - expected) / expected).toBeLessThan(0.005);
    }
  });

  it("only-with-hours filter returns just branches that have opening hours", async () => {
    const hours = "Mo-Fr 09:00-17:00";
    await admin().from("pharmacies").update({ opening_hours: hours }).eq("ods_code", "TST02");
    const repo = createPharmacyRepository(anon());
    const all = await repo.nearest(centre, { radiusMetres: 20_000, limit: 50 });
    const filtered = await repo.nearest(centre, { radiusMetres: 20_000, limit: 50, onlyWithHours: true });
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((p) => p.openingHours !== null)).toBe(true);
    expect(filtered.length).toBeLessThan(all.length);
    expect(filtered.find((p) => p.odsCode === "TST02")?.openingHours).toBe(hours);
  });

  it("RLS: anon can read but cannot insert, update or delete", async () => {
    const db = anon();
    const read = await db.from("pharmacies").select("ods_code").limit(1);
    expect(read.error).toBeNull();
    expect(read.data?.length).toBe(1);

    const ins = await db.from("pharmacies").insert({
      ods_code: "HACK1", slug: "hack", name: "Hack", postcode: "M1 1AE", area_slug: "x",
      address_line1: "", address_line2: "", town: "", county: "",
    });
    expect(ins.error).not.toBeNull();
    const upd = await db.from("pharmacies").update({ name: "Pwned" }).eq("ods_code", "TST01").select();
    expect(upd.error !== null || (upd.data ?? []).length === 0).toBe(true);
    const del = await db.from("pharmacies").delete().eq("ods_code", "TST01").select();
    expect(del.error !== null || (del.data ?? []).length === 0).toBe(true);
    const runs = await db.from("import_runs").select("*");
    expect(runs.error !== null || (runs.data ?? []).length === 0).toBe(true);

    const still = await admin().from("pharmacies").select("name").eq("ods_code", "TST01").single();
    expect(still.data?.name).toBe("Test Near");
  });

  it("RLS: inactive pharmacies are invisible to the public", async () => {
    await admin().from("pharmacies").update({ is_active: false }).eq("ods_code", "TST03");
    const { data } = await anon().from("pharmacies").select("ods_code").eq("ods_code", "TST03");
    expect(data).toEqual([]);
    await admin().from("pharmacies").delete().like("ods_code", "TST%");
  });
});
