/**
 * Adds opening hours to pharmacies from OpenStreetMap (Overpass API, ODbL licence).
 *   npm run enrich:hours
 * Safe to re-run; only changed rows are written. Needs the same env as the importer.
 */
import { config } from "dotenv";
import { readAdminSupabaseEnv } from "../src/config/env";
import { createAdminClient } from "../src/data/clients";
import { createHoursWriter } from "../src/enrichment/supabase-hours-writer";
import { matchOpeningHours, type OsmElement } from "../src/enrichment/osm-hours";

config({ path: ".env.local" });
config({ path: ".env" });

const ENDPOINTS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
const QUERY = `[out:json][timeout:240];
area["ISO3166-2"="GB-ENG"]->.a;
nwr["amenity"="pharmacy"]["opening_hours"](area.a);
out center tags;`;

async function fetchOsm(): Promise<OsmElement[]> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 6; attempt++) {
    const url = ENDPOINTS[attempt % ENDPOINTS.length]!;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "User-Agent": "pharmacy-directory-demo/0.1 (portfolio project)", "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ data: QUERY }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
      return ((await res.json()) as { elements: OsmElement[] }).elements;
    } catch (err) {
      lastError = err;
      console.warn(`Overpass attempt ${attempt + 1} failed: ${(err as Error).message}`);
      await new Promise((r) => setTimeout(r, 5000 * (attempt + 1)));
    }
  }
  throw new Error(`Overpass unavailable: ${(lastError as Error).message}`);
}

async function main() {
  const writer = createHoursWriter(createAdminClient(readAdminSupabaseEnv()));
  const [elements, branches] = await Promise.all([fetchOsm(), writer.loadBranches()]);
  const matches = matchOpeningHours(elements, branches);
  console.log(`OSM pharmacies with hours: ${elements.length}; branches in DB: ${branches.length}; matched: ${matches.size}`);
  if (matches.size < 100) throw new Error("Suspiciously few matches; refusing to overwrite existing hours.");
  const { set, cleared } = await writer.apply(matches, branches);
  console.log(`Updated ${set} branches, cleared ${cleared}.`);
}

main().catch((e) => {
  console.error(String(e instanceof Error ? e.message : e));
  process.exit(1);
});
