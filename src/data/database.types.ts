/**
 * Hand-written types mirroring supabase/migrations. With the Supabase CLI you can regenerate them:
 *   npx supabase gen types typescript --local > src/data/database.types.ts
 * (the shape is the same). Keeping them typed means every query below is checked at compile time.
 */
export type PharmacyRow = {
  id: string;
  ods_code: string;
  slug: string;
  name: string;
  address_line1: string;
  address_line2: string;
  town: string;
  county: string;
  postcode: string;
  phone: string | null;
  area_slug: string;
  latitude: number | null;
  longitude: number | null;
  opening_hours: string | null;
  opening_hours_source: string | null;
  opening_hours_updated_at: string | null;
  is_active: boolean;
  source_changed: string | null;
  last_seen_at: string;
  created_at: string;
  updated_at: string;
};

/** `location` is a generated column, so it is never written by clients. */
export type PharmacyInsert = Omit<
  PharmacyRow,
  "id" | "created_at" | "updated_at" | "last_seen_at" | "is_active" | "source_changed" | "phone" | "latitude" | "longitude"
  | "opening_hours" | "opening_hours_source" | "opening_hours_updated_at"
> &
  Partial<
    Pick<
      PharmacyRow,
      | "id" | "last_seen_at" | "is_active" | "source_changed" | "phone" | "latitude" | "longitude"
      | "opening_hours" | "opening_hours_source" | "opening_hours_updated_at"
    >
  >;

export type ImportRunRow = {
  id: number;
  started_at: string;
  finished_at: string | null;
  source: string;
  rows_read: number;
  rows_upserted: number;
  rows_rejected: number;
  rows_deactivated: number;
};

export type NearestPharmacyRow = Pick<
  PharmacyRow,
  | "id" | "ods_code" | "slug" | "name" | "address_line1" | "address_line2" | "town" | "county"
  | "postcode" | "phone" | "area_slug" | "latitude" | "longitude" | "opening_hours"
> & { distance_m: number };

export type Database = {
  public: {
    Tables: {
      pharmacies: {
        Row: PharmacyRow;
        Insert: PharmacyInsert;
        Update: Partial<PharmacyInsert>;
        Relationships: [];
      };
      import_runs: {
        Row: ImportRunRow;
        Insert: Partial<Omit<ImportRunRow, "id">> & { source: string };
        Update: Partial<Omit<ImportRunRow, "id">>;
        Relationships: [];
      };
    };
    Views: {
      pharmacy_areas: {
        Row: { area_slug: string; town: string; pharmacy_count: number };
        Relationships: [];
      };
    };
    Functions: {
      nearest_pharmacies: {
        Args: {
          p_lat: number;
          p_lng: number;
          p_max_distance_m?: number;
          p_limit?: number;
          p_only_with_hours?: boolean;
        };
        Returns: NearestPharmacyRow[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
