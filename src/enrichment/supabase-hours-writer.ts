import type { TypedSupabase } from "@/data/clients";
import type { Candidate, HoursMatch } from "./osm-hours";

const PAGE = 1000;

export interface StoredBranch extends Candidate {
  openingHours: string | null;
}

/** Service-role access used only by scripts/enrich-hours.ts. */
export function createHoursWriter(db: TypedSupabase) {
  return {
    async loadBranches(): Promise<StoredBranch[]> {
      const out: StoredBranch[] = [];
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await db
          .from("pharmacies")
          .select("ods_code, name, latitude, longitude, opening_hours")
          .not("latitude", "is", null)
          .order("ods_code")
          .range(from, from + PAGE - 1);
        if (error) throw new Error(`loadBranches: ${error.message}`);
        for (const r of data ?? []) {
          if (r.latitude === null || r.longitude === null) continue;
          out.push({ odsCode: r.ods_code, name: r.name, latitude: r.latitude, longitude: r.longitude, openingHours: r.opening_hours });
        }
        if ((data ?? []).length < PAGE) return out;
      }
    },

    /** Sets hours where they changed and clears hours that no longer match anything. Returns counts. */
    async apply(matches: Map<string, HoursMatch>, current: StoredBranch[], now = new Date()) {
      const set: [string, HoursMatch][] = [];
      const clear: string[] = [];
      for (const b of current) {
        const m = matches.get(b.odsCode);
        if (m && m.openingHours !== b.openingHours) set.push([b.odsCode, m]);
        if (!m && b.openingHours !== null) clear.push(b.odsCode);
      }
      const jobs: (() => Promise<void>)[] = [
        ...set.map(([code, m]) => async () => {
          const { error } = await db
            .from("pharmacies")
            .update({ opening_hours: m.openingHours, opening_hours_source: `osm:${m.osmRef}`, opening_hours_updated_at: now.toISOString() })
            .eq("ods_code", code);
          if (error) throw new Error(`update ${code}: ${error.message}`);
        }),
        ...clear.map((code) => async () => {
          const { error } = await db
            .from("pharmacies")
            .update({ opening_hours: null, opening_hours_source: null, opening_hours_updated_at: now.toISOString() })
            .eq("ods_code", code);
          if (error) throw new Error(`clear ${code}: ${error.message}`);
        }),
      ];
      let next = 0;
      await Promise.all(
        Array.from({ length: 10 }, async () => {
          while (next < jobs.length) await jobs[next++]!();
        }),
      );
      return { set: set.length, cleared: clear.length };
    },
  };
}
