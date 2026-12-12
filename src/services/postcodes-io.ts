import { z } from "zod";
import type { PostcodeLookup, PostcodeResolver } from "@/domain/ports";

const responseSchema = z.object({
  status: z.literal(200),
  result: z.object({
    latitude: z.number().nullable(),
    longitude: z.number().nullable(),
    country: z.string().nullable().optional(),
  }),
});

/** postcodes.io: free UK postcode lookup built on open data (ONS, Royal Mail PAF not used). */
export function createPostcodesIoResolver(
  fetchImpl: typeof fetch = fetch,
  baseUrl = "https://api.postcodes.io",
): PostcodeResolver {
  return {
    async resolve(postcode: string): Promise<PostcodeLookup> {
      const res = await fetchImpl(`${baseUrl}/postcodes/${encodeURIComponent(postcode)}`, {
        headers: { Accept: "application/json" },
        // Cache successful lookups for a day in Next.js; harmless elsewhere.
        next: { revalidate: 86_400 },
      } as RequestInit);
      if (res.status === 404) return { status: "not_found" };
      if (!res.ok) throw new Error(`postcodes.io responded with HTTP ${res.status}`);
      const parsed = responseSchema.parse(await res.json());
      const { latitude, longitude, country } = parsed.result;
      // Terminated/non-geographic postcodes exist but have no coordinates.
      if (latitude === null || longitude === null) return { status: "not_found" };
      return { status: "found", location: { latitude, longitude }, country: country ?? null };
    },
  };
}
