import { NextResponse } from "next/server";

/**
 * Postcode autocomplete for the search box. A thin, validated proxy to postcodes.io so the browser only
 * ever talks to our own origin. Always answers 200 with a list (empty on any problem): suggestions are a nicety.
 */
export const runtime = "nodejs";

const QUERY = /^[A-Za-z0-9 ]{2,8}$/;

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("q") ?? "";
  const q = raw.trim().toUpperCase().replace(/\s+/g, " "); // one cache key per prefix
  if (!QUERY.test(q)) return NextResponse.json({ suggestions: [] });
  try {
    const res = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(q)}/autocomplete?limit=6`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(3000),
      next: { revalidate: 86_400 },
    } as RequestInit);
    if (!res.ok) return NextResponse.json({ suggestions: [] });
    const body = (await res.json()) as { result?: unknown };
    const suggestions = Array.isArray(body.result) ? body.result.filter((s): s is string => typeof s === "string").slice(0, 6) : [];
    return NextResponse.json({ suggestions }, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" } });
  } catch {
    return NextResponse.json({ suggestions: [] });
  }
}
