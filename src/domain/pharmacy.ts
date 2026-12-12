/** Core domain types. No framework or database imports allowed in src/domain. */

export interface Pharmacy {
  id: string;
  odsCode: string;
  slug: string;
  name: string;
  addressLine1: string;
  addressLine2: string;
  town: string;
  county: string;
  postcode: string;
  phone: string | null;
  areaSlug: string;
  latitude: number | null;
  longitude: number | null;
  /** OpenStreetMap-syntax opening hours, when we could match the branch (about 1 in 5). */
  openingHours: string | null;
}

export interface PharmacyWithDistance extends Pharmacy {
  distanceMetres: number;
}

export interface Area {
  slug: string;
  name: string;
  pharmacyCount: number;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

/** A map rectangle (what is visible on screen). */
export interface Bounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

export interface LatLng {
  latitude: number;
  longitude: number;
}
