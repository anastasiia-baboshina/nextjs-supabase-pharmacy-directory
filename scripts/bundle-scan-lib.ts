import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

export interface Finding {
  file: string;
  rule: string;
}

const JWT_RE = /eyJ[A-Za-z0-9_-]{10,}\.(eyJ[A-Za-z0-9_-]{10,})\.[A-Za-z0-9_-]{10,}/g;

function* walk(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

/** Checks one file's text for anything that looks like the Supabase service-role key. */
export function scanText(text: string, knownSecrets: string[] = []): string[] {
  const rules: string[] = [];
  for (const s of knownSecrets) if (s.length >= 16 && text.includes(s)) rules.push("contains the configured secret value");
  if (text.includes("SUPABASE_SERVICE_ROLE_KEY")) rules.push("mentions SUPABASE_SERVICE_ROLE_KEY");
  if (/sb_secret_[A-Za-z0-9_-]{10,}/.test(text)) rules.push("contains a Supabase secret key (sb_secret_...)");
  for (const m of text.matchAll(JWT_RE)) {
    try {
      const payload = JSON.parse(Buffer.from(m[1] ?? "", "base64url").toString("utf8")) as { role?: string };
      if (payload.role === "service_role") rules.push("contains a JWT with role=service_role");
    } catch {
      /* not JSON: ignore */
    }
  }
  return rules;
}

/** Scans every file under `dir` (e.g. .next/static, the only code that is sent to browsers). */
export function scanDirectory(dir: string, knownSecrets: string[] = []): Finding[] {
  const findings: Finding[] = [];
  for (const file of walk(dir)) {
    if (!/\.(js|mjs|css|html|json|map|txt)$/.test(file)) continue;
    for (const rule of scanText(readFileSync(file, "utf8"), knownSecrets)) findings.push({ file, rule });
  }
  return findings;
}
