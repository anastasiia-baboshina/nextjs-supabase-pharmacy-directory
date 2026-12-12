import { describe, expect, it } from "vitest";
import { parsePharmaciesCsv } from "@/importer/parse";
import { runImport } from "@/importer/run-import";
import type { Geocoder } from "@/importer/types";
import { MemoryWriter } from "./helpers/memory-writer";

const HEADER = "ods_code,name,address_line1,address_line2,town,county,postcode,phone,last_changed\n";
const GOOD = [
  "FA019,GALEXA PHARMACY,61 ANNESLEY ROAD,HUCKNALL,NOTTINGHAM,,NG15 7DR,01159 638700,2021-10-05",
  "FA026,GRENDON PHARMACY,150 BOOT HILL,GRENDON,ATHERSTONE,WARWICKSHIRE,CV9 2EW,,2024-01-09",
  'FA031,"ST. MARY\'S CHEMIST, LTD",54 BRIDGEGATE,,RETFORD,NOTTINGHAMSHIRE,dn227uz,01777 703299,2022-12-15',
];

function fakeGeocoder() {
  const calls: string[][] = [];
  const geocoder: Geocoder = {
    async geocode(postcodes) {
      calls.push(postcodes);
      return new Map(postcodes.map((p, i) => [p, p === "CV9 2EW" ? null : { latitude: 52 + i / 100, longitude: -1 }]));
    },
  };
  return { geocoder, calls };
}

describe("parsePharmaciesCsv", () => {
  it("normalises names, postcodes, slugs and areas", () => {
    const { valid, rejected } = parsePharmaciesCsv(HEADER + GOOD.join("\n"));
    expect(rejected).toEqual([]);
    expect(valid[0]).toMatchObject({
      ods_code: "FA019",
      name: "Galexa Pharmacy",
      slug: "galexa-pharmacy-fa019",
      area_slug: "nottingham",
      postcode: "NG15 7DR",
    });
    expect(valid[2]).toMatchObject({ name: "St. Mary's Chemist, Ltd", postcode: "DN22 7UZ" });
    expect(valid[1]?.phone).toBeNull();
  });

  it("rejects bad rows with line numbers and keeps the good ones", () => {
    const csv =
      HEADER +
      [
        GOOD[0],
        "FA999,,1 HIGH ST,,LEEDS,,LS1 1AA,,", // missing name
        "FB123,BAD POSTCODE PHARMACY,1 HIGH ST,,LEEDS,,NOT A CODE,,", // invalid postcode
        "!!,WEIRD CODE,1 HIGH ST,,LEEDS,,LS1 1AA,,", // invalid ODS code
        GOOD[0], // duplicate
      ].join("\n");
    const { valid, rejected, rowsRead } = parsePharmaciesCsv(csv);
    expect(rowsRead).toBe(5);
    expect(valid.map((v) => v.ods_code)).toEqual(["FA019"]);
    expect(rejected.map((r) => [r.line, r.reason.split(" ")[0]])).toEqual([
      [3, "missing"],
      [4, "invalid"],
      [5, "invalid"],
      [6, "duplicate"],
    ]);
  });

  it("fails loudly when required columns are missing", () => {
    expect(() => parsePharmaciesCsv("code,title\nA1,B\n")).toThrow(/missing required column/);
  });
});

describe("runImport", () => {
  it("is idempotent: running twice leaves the same data and does not re-geocode", async () => {
    const writer = new MemoryWriter();
    const { geocoder, calls } = fakeGeocoder();
    const csvText = HEADER + GOOD.join("\n");

    const first = await runImport({ csvText, source: "test.csv", writer, geocoder });
    const snapshot = JSON.stringify([...writer.rows.values()].map(({ last_seen_at, ...r }) => r));
    const second = await runImport({ csvText, source: "test.csv", writer, geocoder });

    expect(writer.rows.size).toBe(3); // no duplicates
    expect(JSON.stringify([...writer.rows.values()].map(({ last_seen_at, ...r }) => r))).toBe(snapshot);
    expect(first.rowsUpserted).toBe(3);
    expect(second.rowsUpserted).toBe(3);
    // 2nd run only retries the postcode that failed to geocode last time (CV9 2EW).
    expect(calls[0]).toHaveLength(3);
    expect(calls[1]).toEqual(["CV9 2EW"]);
    expect(first.rowsWithoutCoordinates).toBe(1);
  });

  it("re-geocodes when a branch's postcode changes", async () => {
    const writer = new MemoryWriter();
    const { geocoder, calls } = fakeGeocoder();
    await runImport({ csvText: HEADER + GOOD[0], source: "a", writer, geocoder });
    const moved = GOOD[0]!.replace("NG15 7DR", "NG1 1AA");
    await runImport({ csvText: HEADER + moved, source: "b", writer, geocoder });
    expect(calls[1]).toEqual(["NG1 1AA"]);
    expect(writer.rows.get("FA019")?.postcode).toBe("NG1 1AA");
  });

  it("aborts without writing when too many rows are invalid", async () => {
    const writer = new MemoryWriter();
    const { geocoder } = fakeGeocoder();
    const csvText = HEADER + [GOOD[0], "X1,,,,,,bad,,", "X2,,,,,,bad,,"].join("\n");
    await expect(runImport({ csvText, source: "t", writer, geocoder })).rejects.toThrow(/Import aborted/);
    expect(writer.rows.size).toBe(0);
  });

  it("deactivates branches missing from a full file, but not on small files", async () => {
    const writer = new MemoryWriter();
    const { geocoder } = fakeGeocoder();
    let t = 1_700_000_000_000;
    const now = () => new Date((t += 1000));
    await runImport({ csvText: HEADER + GOOD.join("\n"), source: "full", writer, geocoder, now });

    // Guard: a 2-row file must not wipe the others.
    await expect(
      runImport({ csvText: HEADER + GOOD.slice(0, 2).join("\n"), source: "tiny", writer, geocoder, now, deactivateMissing: true }),
    ).rejects.toThrow(/Refusing to deactivate/);
    expect([...writer.active.values()].every(Boolean)).toBe(true);

    // With a lowered threshold, the missing branch is switched off (not deleted).
    const summary = await runImport({
      csvText: HEADER + GOOD.slice(0, 2).join("\n"),
      source: "full2",
      writer,
      geocoder,
      now,
      deactivateMissing: true,
      minRowsForDeactivation: 2,
    });
    expect(summary.rowsDeactivated).toBe(1);
    expect(writer.active.get("FA031")).toBe(false);
    expect(writer.rows.size).toBe(3);
  });

  it("dry run writes nothing", async () => {
    const writer = new MemoryWriter();
    const { geocoder } = fakeGeocoder();
    const s = await runImport({ csvText: HEADER + GOOD[0], source: "t", writer, geocoder, dryRun: true });
    expect(s.rowsUpserted).toBe(0);
    expect(writer.upsertCalls).toBe(0);
  });
});
