// UK postcode: outward code (area + district) + inward code (sector digit + unit letters).
const POSTCODE_RE = /^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/;

/**
 * Normalises a user-typed UK postcode to canonical form ("sw1a1aa" -> "SW1A 1AA").
 * Returns null when the input does not look like a UK postcode.
 * This is a format check only; existence is checked against postcodes.io.
 */
export function normalisePostcode(input: string): string | null {
  const compact = input.toUpperCase().replace(/\s+/g, "");
  if (compact === "GIR0AA") return "GIR 0AA";
  const m = POSTCODE_RE.exec(compact);
  return m ? `${m[1]} ${m[2]}` : null;
}
