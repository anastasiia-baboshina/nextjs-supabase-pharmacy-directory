import { formatAddress } from "./format";
import type { Pharmacy } from "./pharmacy";

type Place = Pick<Pharmacy, "name" | "addressLine1" | "addressLine2" | "town" | "county" | "postcode">;

/** Plain links to Google Maps: no API key, no tracking script on our pages. */
export function googleMapsUrl(p: Place): string {
  const query = `${p.name}, ${formatAddress(p)}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function googleMapsDirectionsUrl(p: Place): string {
  const destination = `${p.name}, ${formatAddress(p)}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}
