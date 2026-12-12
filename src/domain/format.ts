export const METRES_PER_MILE = 1609.344;

/** Distances are shown in miles, as UK users expect. */
export function formatDistance(metres: number): string {
  const miles = metres / METRES_PER_MILE;
  return miles < 0.1 ? "under 0.1 mi" : `${miles.toFixed(1)} mi`;
}

export function formatAddress(p: {
  addressLine1: string;
  addressLine2: string;
  town: string;
  county: string;
  postcode: string;
}): string {
  return [p.addressLine1, p.addressLine2, p.town, p.county, p.postcode].filter(Boolean).join(", ");
}
