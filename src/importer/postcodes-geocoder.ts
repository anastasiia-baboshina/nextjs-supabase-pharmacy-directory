import { z } from "zod";
import type { Coordinates, Geocoder } from "./types";

const bulkSchema = z.object({
  result: z.array(
    z.object({
      query: z.string(),
      result: z.object({ latitude: z.number().nullable(), longitude: z.number().nullable() }).nullable(),
    }),
  ),
});

/** Bulk lookup (100 postcodes per request) against postcodes.io. */
export function createPostcodesIoGeocoder(
  fetchImpl: typeof fetch = fetch,
  baseUrl = "https://api.postcodes.io",
): Geocoder {
  return {
    async geocode(postcodes) {
      const out = new Map<string, Coordinates | null>();
      for (let i = 0; i < postcodes.length; i += 100) {
        const chunk = postcodes.slice(i, i + 100);
        const body = await postWithRetry(fetchImpl, `${baseUrl}/postcodes`, { postcodes: chunk });
        const parsed = bulkSchema.parse(body);
        for (const item of parsed.result) {
          const r = item.result;
          out.set(
            item.query,
            r && r.latitude !== null && r.longitude !== null
              ? { latitude: r.latitude, longitude: r.longitude }
              : null,
          );
        }
      }
      return out;
    },
  };
}

async function postWithRetry(fetchImpl: typeof fetch, url: string, body: unknown, attempt = 1): Promise<unknown> {
  try {
    const res = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    if (attempt >= 4) throw new Error(`postcodes.io bulk lookup failed: ${(err as Error).message}`);
    await new Promise((r) => setTimeout(r, 400 * attempt));
    return postWithRetry(fetchImpl, url, body, attempt + 1);
  }
}
