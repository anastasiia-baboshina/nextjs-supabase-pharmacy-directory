/**
 * Import pharmacies from a CSV into Supabase (idempotent; safe to re-run).
 *
 *   npm run import                                   # data/sample-pharmacies.csv
 *   npm run import -- data/ods-full.csv --deactivate-missing
 *   npm run import -- some.csv --dry-run
 *
 * Needs NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
 * (from .env.local or the environment).
 */
import { config } from "dotenv";
import { readFileSync } from "node:fs";
import { createAdminClient } from "../src/data/clients";
import { readAdminSupabaseEnv } from "../src/config/env";
import { createPostcodesIoGeocoder } from "../src/importer/postcodes-geocoder";
import { runImport } from "../src/importer/run-import";
import { createSupabaseWriter } from "../src/importer/supabase-writer";

config({ path: ".env.local" });
config({ path: ".env" });

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--")) ?? "data/sample-pharmacies.csv";
const flag = (n: string) => args.includes(`--${n}`);

async function main() {
  const csvText = readFileSync(file, "utf8");
  const db = createAdminClient(readAdminSupabaseEnv());
  const summary = await runImport({
    csvText,
    source: file,
    writer: createSupabaseWriter(db),
    geocoder: createPostcodesIoGeocoder(),
    deactivateMissing: flag("deactivate-missing"),
    dryRun: flag("dry-run"),
  });
  const { rejected, ...counts } = summary;
  console.log(flag("dry-run") ? "DRY RUN (nothing written)" : "Import finished");
  console.table(counts);
  if (rejected.length) {
    console.warn(`Rejected rows (showing up to 20 of ${rejected.length}):`);
    for (const r of rejected.slice(0, 20)) console.warn(`  line ${r.line} [${r.odsCode || "?"}]: ${r.reason}`);
  }
}

main().catch((err) => {
  console.error(String(err instanceof Error ? err.message : err));
  process.exit(1);
});
