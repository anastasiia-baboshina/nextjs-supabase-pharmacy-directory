export const CSV_COLUMNS = [
  "ods_code",
  "name",
  "address_line1",
  "address_line2",
  "town",
  "county",
  "postcode",
  "phone",
  "last_changed",
] as const;

function esc(v: string): string {
  return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function toCsv(rows: Record<string, string>[]): string {
  const lines = [CSV_COLUMNS.join(",")];
  for (const r of rows) lines.push(CSV_COLUMNS.map((c) => esc(r[c] ?? "")).join(","));
  return lines.join("\n") + "\n";
}
