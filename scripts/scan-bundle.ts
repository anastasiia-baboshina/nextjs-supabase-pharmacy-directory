/**
 * Fails (exit 1) if the Supabase service-role key could be present in the browser bundle.
 * Run after `next build`:  npm run build && npm run scan:bundle
 * If SUPABASE_SERVICE_ROLE_KEY is set in the environment, its exact value is searched for too.
 */
import { existsSync } from "node:fs";
import { config } from "dotenv";
import { scanDirectory } from "./bundle-scan-lib";

config({ path: ".env.local" });
const dirs = [".next/static", "public"].filter(existsSync);
if (!existsSync(".next/static")) {
  console.error("No .next/static found. Run `npm run build` first.");
  process.exit(1);
}
const secrets = [process.env.SUPABASE_SERVICE_ROLE_KEY].filter((s): s is string => Boolean(s));
const findings = dirs.flatMap((d) => scanDirectory(d, secrets));

if (findings.length) {
  console.error("SECURITY: service-role key material found in client-visible files:");
  for (const f of findings) console.error(`  ${f.file}: ${f.rule}`);
  process.exit(1);
}
console.log(
  `Bundle scan OK: ${dirs.join(", ")} contain no service-role key` +
    (secrets.length ? " (exact configured value checked)." : " (no key configured: pattern checks only)."),
);
