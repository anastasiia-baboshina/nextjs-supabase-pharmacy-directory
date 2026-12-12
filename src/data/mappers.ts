import type { Area, Pharmacy, PharmacyWithDistance } from "@/domain/pharmacy";
import type { NearestPharmacyRow, PharmacyRow } from "./database.types";

type PharmacyFields = Pick<
  PharmacyRow,
  | "id" | "ods_code" | "slug" | "name" | "address_line1" | "address_line2" | "town" | "county"
  | "postcode" | "phone" | "area_slug" | "latitude" | "longitude" | "opening_hours"
>;

export function toPharmacy(r: PharmacyFields): Pharmacy {
  return {
    id: r.id,
    odsCode: r.ods_code,
    slug: r.slug,
    name: r.name,
    addressLine1: r.address_line1,
    addressLine2: r.address_line2,
    town: r.town,
    county: r.county,
    postcode: r.postcode,
    phone: r.phone,
    areaSlug: r.area_slug,
    latitude: r.latitude,
    longitude: r.longitude,
    openingHours: r.opening_hours,
  };
}

export function toPharmacyWithDistance(r: NearestPharmacyRow): PharmacyWithDistance {
  return { ...toPharmacy(r), distanceMetres: r.distance_m };
}

export function toArea(r: { area_slug: string; town: string; pharmacy_count: number }): Area {
  return { slug: r.area_slug, name: r.town, pharmacyCount: r.pharmacy_count };
}
