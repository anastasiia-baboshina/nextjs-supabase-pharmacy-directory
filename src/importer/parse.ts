import { parse } from "csv-parse/sync";
import { z } from "zod";
import { normalisePostcode } from "@/domain/postcode";
import { slugify, titleCase } from "@/domain/text";
import type { PharmacyRecord, RejectedRow } from "./types";

const rowSchema = z.object({
  ods_code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{3,10}$/, "invalid ODS code"),
  name: z.string().trim().min(1, "missing name"),
  address_line1: z.string().trim().default(""),
  address_line2: z.string().trim().default(""),
  town: z.string().trim().default(""),
  county: z.string().trim().default(""),
  postcode: z.string().trim(),
  phone: z.string().trim().default(""),
  last_changed: z.string().trim().default(""),
});

export const REQUIRED_COLUMNS = ["ods_code", "name", "postcode"] as const;

export interface ParseResult {
  valid: PharmacyRecord[];
  rejected: RejectedRow[];
  rowsRead: number;
}

export function parsePharmaciesCsv(csvText: string): ParseResult {
  let raw: Record<string, string>[];
  try {
    raw = parse(csvText, {
      columns: (header: string[]) => header.map((h) => h.trim().toLowerCase()),
      bom: true,
      skip_empty_lines: true,
      relax_column_count: true,
      trim: true,
    });
  } catch (err) {
    throw new Error(`CSV could not be parsed: ${(err as Error).message}`);
  }

  const first = raw[0];
  if (first) {
    const missing = REQUIRED_COLUMNS.filter((c) => !(c in first));
    if (missing.length) throw new Error(`CSV is missing required column(s): ${missing.join(", ")}`);
  }

  const valid = new Map<string, PharmacyRecord>();
  const rejected: RejectedRow[] = [];

  raw.forEach((row, index) => {
    const line = index + 2;
    const parsed = rowSchema.safeParse(row);
    const odsCode = (row.ods_code ?? "").trim().toUpperCase();
    if (!parsed.success) {
      rejected.push({ line, odsCode, reason: parsed.error.issues.map((i) => i.message).join("; ") });
      return;
    }
    const d = parsed.data;
    const postcode = normalisePostcode(d.postcode);
    if (!postcode) {
      rejected.push({ line, odsCode, reason: `invalid postcode "${d.postcode}"` });
      return;
    }
    if (valid.has(d.ods_code)) {
      rejected.push({ line, odsCode, reason: "duplicate ODS code in file (first occurrence kept)" });
      return;
    }
    const town = titleCase(d.town);
    const name = titleCase(d.name);
    valid.set(d.ods_code, {
      ods_code: d.ods_code,
      slug: `${slugify(name) || "pharmacy"}-${d.ods_code.toLowerCase()}`,
      name,
      address_line1: titleCase(d.address_line1),
      address_line2: titleCase(d.address_line2),
      town,
      county: titleCase(d.county),
      postcode,
      phone: d.phone || null,
      // Fall back to the postcode district so every branch is reachable from some area page.
      area_slug: slugify(town) || slugify(postcode.split(" ")[0] ?? "") || "unknown",
      source_changed: /^\d{4}-\d{2}-\d{2}$/.test(d.last_changed) ? d.last_changed : null,
    });
  });

  return { valid: [...valid.values()], rejected, rowsRead: raw.length };
}
