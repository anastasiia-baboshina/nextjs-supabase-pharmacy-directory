import { NextResponse } from "next/server";
import { getPlaceGeocoder } from "@/data/gateway";

/**
 * Address / town autocomplete. A validated, cached, throttled proxy to the place geocoder so the browser only talks
 * to our own origin. Always answers 200 with a list (empty on any problem): suggestions are a nicety.
 */
export const runtime = "nodejs";

const QUERY = /^[\p{L}\p{N} ,.'&/-]{3,80}$/u;

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (!QUERY.test(q)) return NextResponse.json({ suggestions: [] });
  try {
    const matches = await getPlaceGeocoder().search(q, { limit: 5 });
    return NextResponse.json({ suggestions: matches.map((m) => m.label) }, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
  } catch {
    return NextResponse.json({ suggestions: [] });
  }
}
