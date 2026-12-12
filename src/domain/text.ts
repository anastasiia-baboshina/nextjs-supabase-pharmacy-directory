export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const KEEP_UPPER = new Set(["UK", "NHS", "GP", "PLC", "LLP", "CIC", "II", "III"]);

/** "ST. MARY'S PHARMACY (LONDON)" -> "St. Mary's Pharmacy (London)". NHS data is stored in capitals. */
export function titleCase(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/(^|[\s(/\-.])([a-z])/g, (_m, sep: string, ch: string) => sep + ch.toUpperCase())
    .replace(/'S\b/g, "'s")
    .split(/(\s+)/)
    .map((w) => (KEEP_UPPER.has(w.toUpperCase()) ? w.toUpperCase() : w))
    .join("");
}
