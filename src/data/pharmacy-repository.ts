import type { Area, Bounds, LatLng, Page, Pharmacy, PharmacyWithDistance } from "@/domain/pharmacy";
import type { PharmacyRepository } from "@/domain/ports";
import type { TypedSupabase } from "./clients";
import { toArea, toPharmacy, toPharmacyWithDistance } from "./mappers";

const COLUMNS =
  "id, ods_code, slug, name, address_line1, address_line2, town, county, postcode, phone, area_slug, latitude, longitude, opening_hours";
const PAGE = 1000; // PostgREST default max rows per request

function fail(op: string, error: { message: string }): never {
  throw new Error(`Data access error in ${op}: ${error.message}`);
}

/** The only place that knows table/column names for reads. Pages and services never see SQL. */
export function createPharmacyRepository(db: TypedSupabase): PharmacyRepository {
  return {
    async getBySlug(slug) {
      const { data, error } = await db.from("pharmacies").select(COLUMNS).eq("slug", slug).maybeSingle();
      if (error) fail("getBySlug", error);
      return data ? toPharmacy(data) : null;
    },

    async getByOdsCode(odsCode) {
      const { data, error } = await db
        .from("pharmacies")
        .select(COLUMNS)
        .eq("ods_code", odsCode.toUpperCase())
        .maybeSingle();
      if (error) fail("getByOdsCode", error);
      return data ? toPharmacy(data) : null;
    },

    async getArea(slug): Promise<Area | null> {
      const { data, error } = await db.from("pharmacy_areas").select("*").eq("area_slug", slug).maybeSingle();
      if (error) fail("getArea", error);
      return data ? toArea(data) : null;
    },

    async listAreas(opts = {}): Promise<Area[]> {
      const base = () => db.from("pharmacy_areas").select("*").order("pharmacy_count", { ascending: false }).order("area_slug");
      let areas: Area[] = [];
      if (opts.limit) {
        const { data, error } = await base().limit(opts.limit);
        if (error) fail("listAreas", error);
        areas = (data ?? []).map(toArea);
      } else {
        // PostgREST caps every response (1000 rows by default), so page through.
        for (let from = 0; ; from += PAGE) {
          const { data, error } = await base().range(from, from + PAGE - 1);
          if (error) fail("listAreas", error);
          areas.push(...(data ?? []).map(toArea));
          if ((data ?? []).length < PAGE) break;
        }
      }
      // Alphabetical when showing everything, by size when showing "top N".
      return opts.limit ? areas : areas.sort((a, b) => a.name.localeCompare(b.name));
    },

    async listByArea(areaSlug, { page, pageSize }): Promise<Page<Pharmacy>> {
      const from = (page - 1) * pageSize;
      const { data, error, count } = await db
        .from("pharmacies")
        .select(COLUMNS, { count: "exact" })
        .eq("area_slug", areaSlug)
        .order("name")
        .order("ods_code")
        .range(from, from + pageSize - 1);
      if (error) fail("listByArea", error);
      return { items: (data ?? []).map(toPharmacy), total: count ?? 0, page, pageSize };
    },

    async listAllSlugs() {
      const out: { slug: string; lastChanged: string | null }[] = [];
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await db
          .from("pharmacies")
          .select("slug, source_changed")
          .order("ods_code")
          .range(from, from + PAGE - 1);
        if (error) fail("listAllSlugs", error);
        const rows = data ?? [];
        out.push(...rows.map((r) => ({ slug: r.slug, lastChanged: r.source_changed })));
        if (rows.length < PAGE) return out;
      }
    },

    async listFeaturedSlugs(limit) {
      const { data, error } = await db.from("pharmacies").select("slug").order("ods_code").limit(limit);
      if (error) fail("listFeaturedSlugs", error);
      return (data ?? []).map((r) => r.slug);
    },

    async inBounds(b: Bounds, { limit, onlyWithHours = false }) {
      let q = db
        .from("pharmacies")
        .select(COLUMNS)
        .gte("latitude", b.south)
        .lte("latitude", b.north)
        .gte("longitude", b.west)
        .lte("longitude", b.east)
        .order("ods_code") // deterministic subset when the box holds more than `limit`
        .limit(limit);
      if (onlyWithHours) q = q.not("opening_hours", "is", null);
      const { data, error } = await q;
      if (error) fail("inBounds", error);
      return (data ?? []).map(toPharmacy);
    },

    async listAreaPoints(areaSlug) {
      const out: LatLng[] = [];
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await db
          .from("pharmacies")
          .select("latitude, longitude")
          .eq("area_slug", areaSlug)
          .not("latitude", "is", null)
          .not("longitude", "is", null)
          .order("ods_code")
          .range(from, from + PAGE - 1);
        if (error) fail("listAreaPoints", error);
        const rows = data ?? [];
        for (const r of rows) if (r.latitude !== null && r.longitude !== null) out.push({ latitude: r.latitude, longitude: r.longitude });
        if (rows.length < PAGE) return out;
      }
    },

    async listAllPoints() {
      const out: (LatLng & { areaSlug: string })[] = [];
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await db
          .from("pharmacies")
          .select("latitude, longitude, area_slug")
          .not("latitude", "is", null)
          .not("longitude", "is", null)
          .order("ods_code")
          .range(from, from + PAGE - 1);
        if (error) fail("listAllPoints", error);
        const rows = data ?? [];
        for (const r of rows) if (r.latitude !== null && r.longitude !== null) out.push({ latitude: r.latitude, longitude: r.longitude, areaSlug: r.area_slug });
        if (rows.length < PAGE) return out;
      }
    },

    async counts() {
      const [total, hours] = await Promise.all([
        db.from("pharmacies").select("id", { count: "exact", head: true }),
        db.from("pharmacies").select("id", { count: "exact", head: true }).not("opening_hours", "is", null),
      ]);
      if (total.error) fail("counts", total.error);
      if (hours.error) fail("counts", hours.error);
      return { total: total.count ?? 0, withHours: hours.count ?? 0 };
    },

    async nearest(origin: LatLng, { radiusMetres, limit, onlyWithHours = false }): Promise<PharmacyWithDistance[]> {
      const { data, error } = await db.rpc("nearest_pharmacies", {
        p_lat: origin.latitude,
        p_lng: origin.longitude,
        p_max_distance_m: radiusMetres,
        p_limit: limit,
        p_only_with_hours: onlyWithHours,
      });
      if (error) fail("nearest", error);
      // The SQL already orders by distance; sort again so the contract holds for any implementation.
      return (data ?? []).map(toPharmacyWithDistance).sort((a, b) => a.distanceMetres - b.distanceMetres);
    },
  };
}
