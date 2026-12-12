import type { PlaceGeocoder, PlaceMatch } from "@/domain/ports";

/**
 * Free-text place search on OpenStreetMap's Nominatim (data © OpenStreetMap contributors, ODbL).
 * Their usage policy asks for: a real User-Agent, at most one request per second, caching, and no heavy use.
 * So: requests go through one queue that spaces them out, identical queries are cached, and this is only used
 * from our server (never from the browser). For real traffic, swap this adapter for a hosted geocoder:
 * it implements the small `PlaceGeocoder` port and nothing else depends on it.
 */
const ENDPOINT = "https://nominatim.openstreetmap.org/search";
const MIN_GAP_MS = 1100;
const MAX_QUEUE = 4;

let chain: Promise<unknown> = Promise.resolve();
let waiting = 0;
let lastStart = 0;

/** Runs `job` after previous jobs, at least MIN_GAP_MS after the last start. Rejects when too many are waiting. */
function throttled<T>(job: () => Promise<T>): Promise<T> {
  if (waiting >= MAX_QUEUE) return Promise.reject(new Error("geocoder busy"));
  waiting += 1;
  const run = chain.then(async () => {
    const wait = lastStart + MIN_GAP_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastStart = Date.now();
    try {
      return await job();
    } finally {
      waiting -= 1;
    }
  });
  chain = run.catch(() => undefined);
  return run;
}

interface NominatimRow {
  display_name?: string;
  lat?: string;
  lon?: string;
}

/** "10, Baker Street, Marylebone, London, Greater London, England, NW1 6XE, United Kingdom" -> "10 Baker Street, Marylebone, London" */
export function shortLabel(displayName: string): string {
  const parts = displayName.split(",").map((p) => p.trim()).filter(Boolean);
  const cleaned = parts.filter((p) => !/^(united kingdom|england|scotland|wales|northern ireland)$/i.test(p));
  const head = /^\d+[a-z]?$/i.test(cleaned[0] ?? "") && cleaned[1] ? [`${cleaned[0]} ${cleaned[1]}`, ...cleaned.slice(2)] : cleaned;
  return head.slice(0, 3).join(", ");
}

export function createNominatimGeocoder(fetchImpl: typeof fetch = fetch): PlaceGeocoder {
  return {
    async search(query, opts = {}) {
      const q = query.trim();
      if (q.length < 3) return [];
      const url = `${ENDPOINT}?${new URLSearchParams({ q, format: "jsonv2", countrycodes: "gb", limit: String(opts.limit ?? 5) })}`;
      const res = await throttled(() =>
        fetchImpl(url, {
          headers: { Accept: "application/json", "User-Agent": "pharmacy-directory-demo/1.0 (open-data demo)" },
          signal: AbortSignal.timeout(5000),
          next: { revalidate: 86_400 },
        } as RequestInit),
      );
      if (!res.ok) throw new Error(`geocoder ${res.status}`);
      const rows = (await res.json()) as NominatimRow[];
      const seen = new Set<string>();
      const out: PlaceMatch[] = [];
      for (const r of rows) {
        const latitude = Number(r.lat);
        const longitude = Number(r.lon);
        if (!r.display_name || !Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;
        const label = shortLabel(r.display_name);
        if (!label || seen.has(label)) continue;
        seen.add(label);
        out.push({ label, location: { latitude, longitude } });
      }
      return out;
    },
  };
}
