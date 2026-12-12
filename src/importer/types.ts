/** A validated, normalised row ready to be written. */
export interface PharmacyRecord {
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
  source_changed: string | null;
}

export interface UpsertRecord extends PharmacyRecord {
  latitude: number | null;
  longitude: number | null;
  is_active: true;
  last_seen_at: string;
}

export interface RejectedRow {
  line: number; // 1-based line in the CSV file (header = line 1)
  odsCode: string;
  reason: string;
}

export interface KnownLocation {
  postcode: string;
  latitude: number | null;
  longitude: number | null;
}

export interface RunSummary {
  source: string;
  rowsRead: number;
  rowsRejected: number;
  rowsUpserted: number;
  rowsGeocoded: number;
  rowsWithoutCoordinates: number;
  rowsDeactivated: number;
  rejected: RejectedRow[];
}

/** Write side. The Supabase implementation uses the service-role client; tests use an in-memory one. */
export interface PharmacyWriter {
  loadKnownLocations(): Promise<Map<string, KnownLocation>>;
  upsert(records: UpsertRecord[]): Promise<void>;
  deactivateNotSeenSince(runStartedAt: string): Promise<number>;
  recordRun(summary: RunSummary, startedAt: string): Promise<void>;
}

export type Coordinates = { latitude: number; longitude: number };

/** postcode (normalised) -> coordinates, or null if the postcode could not be resolved. */
export interface Geocoder {
  geocode(postcodes: string[]): Promise<Map<string, Coordinates | null>>;
}
