import type { KnownLocation, PharmacyWriter, RunSummary, UpsertRecord } from "@/importer/types";

/** In-memory stand-in for the Supabase writer: upsert by ods_code, like the real table. */
export class MemoryWriter implements PharmacyWriter {
  rows = new Map<string, UpsertRecord>();
  active = new Map<string, boolean>();
  runs: RunSummary[] = [];
  upsertCalls = 0;

  async loadKnownLocations() {
    const m = new Map<string, KnownLocation>();
    for (const r of this.rows.values()) m.set(r.ods_code, { postcode: r.postcode, latitude: r.latitude, longitude: r.longitude });
    return m;
  }
  async upsert(records: UpsertRecord[]) {
    this.upsertCalls++;
    for (const r of records) {
      this.rows.set(r.ods_code, r);
      this.active.set(r.ods_code, true);
    }
  }
  async deactivateNotSeenSince(ts: string) {
    let n = 0;
    for (const r of this.rows.values()) {
      if (r.last_seen_at < ts && this.active.get(r.ods_code)) {
        this.active.set(r.ods_code, false);
        n++;
      }
    }
    return n;
  }
  async recordRun(s: RunSummary) {
    this.runs.push(s);
  }
}
