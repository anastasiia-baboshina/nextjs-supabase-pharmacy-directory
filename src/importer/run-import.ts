import { parsePharmaciesCsv } from "./parse";
import type { Geocoder, PharmacyWriter, RunSummary, UpsertRecord } from "./types";

export interface RunImportOptions {
  csvText: string;
  source: string;
  writer: PharmacyWriter;
  geocoder: Geocoder;
  now?: () => Date;
  /** Mark pharmacies absent from this file as inactive (use for full files only). */
  deactivateMissing?: boolean;
  /** Safety net: refuse to deactivate anything if the file has fewer valid rows than this. */
  minRowsForDeactivation?: number;
  /** Abort before writing if more than this share of rows is invalid (default 5%). */
  maxRejectRatio?: number;
  chunkSize?: number;
  dryRun?: boolean;
}

/**
 * CSV -> validated rows -> geocode only what is new/changed -> upsert by ODS code.
 * Safe to re-run: the natural key (ods_code) makes the end state identical every time.
 */
export async function runImport(opts: RunImportOptions): Promise<RunSummary> {
  const {
    csvText,
    source,
    writer,
    geocoder,
    deactivateMissing = false,
    minRowsForDeactivation = 1000,
    maxRejectRatio = 0.05,
    chunkSize = 500,
    dryRun = false,
  } = opts;
  const startedAt = (opts.now?.() ?? new Date()).toISOString();

  const { valid, rejected, rowsRead } = parsePharmaciesCsv(csvText);
  const summary: RunSummary = {
    source,
    rowsRead,
    rowsRejected: rejected.length,
    rowsUpserted: 0,
    rowsGeocoded: 0,
    rowsWithoutCoordinates: 0,
    rowsDeactivated: 0,
    rejected,
  };

  if (rowsRead === 0 || valid.length === 0) {
    throw new Error("Import aborted: the file contains no valid rows.");
  }
  if (rejected.length / rowsRead > maxRejectRatio) {
    throw new Error(
      `Import aborted: ${rejected.length} of ${rowsRead} rows are invalid (limit ${(maxRejectRatio * 100).toFixed(0)}%). ` +
        `First problem: line ${rejected[0]?.line} ${rejected[0]?.reason}`,
    );
  }

  // Only call postcodes.io for branches we have not located yet (or whose postcode changed).
  const known = await writer.loadKnownLocations();
  const needsGeocode = new Set<string>();
  for (const r of valid) {
    const k = known.get(r.ods_code);
    if (!k || k.postcode !== r.postcode || k.latitude === null || k.longitude === null) needsGeocode.add(r.postcode);
  }
  const fresh = await geocoder.geocode([...needsGeocode]);
  summary.rowsGeocoded = needsGeocode.size;

  const records: UpsertRecord[] = valid.map((r) => {
    const k = known.get(r.ods_code);
    const reuse = k && k.postcode === r.postcode && k.latitude !== null && k.longitude !== null;
    const c = reuse ? { latitude: k.latitude as number, longitude: k.longitude as number } : fresh.get(r.postcode) ?? null;
    return {
      ...r,
      latitude: c?.latitude ?? null,
      longitude: c?.longitude ?? null,
      is_active: true,
      last_seen_at: startedAt,
    };
  });
  summary.rowsWithoutCoordinates = records.filter((r) => r.latitude === null).length;

  if (!dryRun) {
    for (let i = 0; i < records.length; i += chunkSize) {
      await writer.upsert(records.slice(i, i + chunkSize));
    }
    summary.rowsUpserted = records.length;

    if (deactivateMissing) {
      if (valid.length < minRowsForDeactivation) {
        throw new Error(
          `Refusing to deactivate missing pharmacies: only ${valid.length} valid rows (minimum ${minRowsForDeactivation}). ` +
            `Rows were upserted; nothing was deactivated.`,
        );
      }
      summary.rowsDeactivated = await writer.deactivateNotSeenSince(startedAt);
    }
    await writer.recordRun(summary, startedAt);
  }
  return summary;
}
