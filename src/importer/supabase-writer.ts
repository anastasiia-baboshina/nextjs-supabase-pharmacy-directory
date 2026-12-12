import type { TypedSupabase } from "@/data/clients";
import type { KnownLocation, PharmacyWriter, RunSummary, UpsertRecord } from "./types";

const PAGE = 1000;

/** Write-side data access. Requires a service-role client (RLS has no write policies by design). */
export function createSupabaseWriter(db: TypedSupabase): PharmacyWriter {
  return {
    async loadKnownLocations() {
      const map = new Map<string, KnownLocation>();
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await db
          .from("pharmacies")
          .select("ods_code, postcode, latitude, longitude")
          .order("ods_code")
          .range(from, from + PAGE - 1);
        if (error) throw new Error(`loadKnownLocations: ${error.message}`);
        for (const r of data ?? []) {
          map.set(r.ods_code, { postcode: r.postcode, latitude: r.latitude, longitude: r.longitude });
        }
        if ((data ?? []).length < PAGE) return map;
      }
    },

    async upsert(records: UpsertRecord[]) {
      const { error } = await db.from("pharmacies").upsert(records, { onConflict: "ods_code" });
      if (error) throw new Error(`upsert: ${error.message}`);
    },

    async deactivateNotSeenSince(runStartedAt) {
      const { data, error } = await db
        .from("pharmacies")
        .update({ is_active: false })
        .lt("last_seen_at", runStartedAt)
        .eq("is_active", true)
        .select("id");
      if (error) throw new Error(`deactivate: ${error.message}`);
      return data?.length ?? 0;
    },

    async recordRun(s: RunSummary, startedAt: string) {
      const { error } = await db.from("import_runs").insert({
        source: s.source,
        started_at: startedAt,
        finished_at: new Date().toISOString(),
        rows_read: s.rowsRead,
        rows_upserted: s.rowsUpserted,
        rows_rejected: s.rowsRejected,
        rows_deactivated: s.rowsDeactivated,
      });
      if (error) throw new Error(`recordRun: ${error.message}`);
    },
  };
}
