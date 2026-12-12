/**
 * Downloads active English pharmacies from the NHS Organisation Data Service (ODS)
 * Organisation Reference Data API and writes them to a CSV file.
 *
 *   npm run fetch:ods                      -> data/ods-full.csv (all of England, ~10k rows)
 *   npm run fetch:ods -- --limit 300 --out data/sample-pharmacies.csv
 *
 * Source:  https://directory.spineservices.nhs.uk/ORD/2-0-0/  (role RO182 = PHARMACY)
 * Licence: Open Government Licence v3.0 (see README).
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { CSV_COLUMNS, toCsv } from "../src/importer/csv-format";

const BASE = "https://directory.spineservices.nhs.uk/ORD/2-0-0";

function arg(name: string, fallback?: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
}

async function getJson<T>(url: string, attempt = 1): Promise<T> {
  try {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } catch (err) {
    if (attempt >= 4) throw new Error(`Failed ${url}: ${(err as Error).message}`);
    await new Promise((r) => setTimeout(r, 500 * attempt));
    return getJson<T>(url, attempt + 1);
  }
}

type ListResponse = { Organisations: { OrgId: string; PostCode?: string }[] };
type DetailResponse = {
  Organisation: {
    Name: string;
    Status: string;
    LastChangeDate?: string;
    GeoLoc?: {
      Location?: {
        AddrLn1?: string;
        AddrLn2?: string;
        AddrLn3?: string;
        Town?: string;
        County?: string;
        PostCode?: string;
        Country?: string;
      };
    };
    Contacts?: { Contact?: { type: string; value: string }[] };
  };
};

async function main() {
  const limit = Number(arg("limit", "0"));
  const out = arg("out") ?? "data/ods-full.csv";
  const codes: string[] = [];
  for (let offset = 1; ; offset += 1000) {
    const page = await getJson<ListResponse>(
      `${BASE}/organisations?PrimaryRoleId=RO182&Status=Active&Limit=1000&Offset=${offset}`,
    ).catch(() => ({ Organisations: [] }) as ListResponse);
    if (page.Organisations.length === 0) break;
    codes.push(...page.Organisations.map((o) => o.OrgId));
    if (page.Organisations.length < 1000) break;
  }
  codes.sort();
  // For a sample, take an evenly spread subset so it covers many areas.
  const selected =
    limit > 0 && limit < codes.length
      ? Array.from({ length: limit }, (_, i) => codes[Math.floor((i * codes.length) / limit)])
      : codes;
  console.log(`Listed ${codes.length} active pharmacies; fetching ${selected.length} details...`);

  const rows: Record<string, string>[] = [];
  let next = 0;
  async function worker() {
    while (next < selected.length) {
      const code = selected[next++];
      if (!code) break;
      const { Organisation: o } = await getJson<DetailResponse>(`${BASE}/organisations/${code}`);
      const loc = o.GeoLoc?.Location ?? {};
      if ((loc.Country ?? "").toUpperCase() !== "ENGLAND") continue;
      const tel = o.Contacts?.Contact?.find((c) => c.type === "tel")?.value ?? "";
      rows.push({
        ods_code: code,
        name: o.Name,
        address_line1: loc.AddrLn1 ?? "",
        address_line2: [loc.AddrLn2, loc.AddrLn3].filter(Boolean).join(", "),
        town: loc.Town ?? "",
        county: loc.County ?? "",
        postcode: loc.PostCode ?? "",
        phone: tel,
        last_changed: o.LastChangeDate ?? "",
      });
      if (rows.length % 500 === 0) console.log(`  ${rows.length} rows`);
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
  rows.sort((a, b) => (a.ods_code ?? "").localeCompare(b.ods_code ?? ""));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, toCsv(rows));
  console.log(`Wrote ${rows.length} rows (${CSV_COLUMNS.length} columns) to ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
