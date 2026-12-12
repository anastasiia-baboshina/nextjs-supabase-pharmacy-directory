import * as Sentry from "@sentry/nextjs";
import { NextResponse } from "next/server";
import { getPharmacyRepository, getPostcodeResolver } from "@/data/gateway";
import { searchNearPostcode } from "@/services/search-service";

/** GET /api/pharmacies/nearest?postcode=M1%201AE&limit=10&hours=1 (hours=1: only branches with opening hours) — thin adapter over the search service. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const limit = clampInt(params.get("limit"), 1, 50, 20);

  const result = await searchNearPostcode(
    params.get("postcode") ?? "",
    {
      repository: getPharmacyRepository(),
      resolver: getPostcodeResolver(),
      reportError: (e) => Sentry.captureException(e),
    },
    { limit, onlyWithHours: params.get("hours") === "1" },
  );

  switch (result.kind) {
    case "ok":
      return NextResponse.json({ postcode: result.postcode, origin: result.origin, results: result.results });
    case "invalid_postcode":
      return NextResponse.json({ error: "invalid_postcode", message: "Not a valid UK postcode." }, { status: 400 });
    case "postcode_not_found":
      return NextResponse.json({ error: "postcode_not_found", message: "Postcode not found." }, { status: 404 });
    case "lookup_unavailable":
      return NextResponse.json({ error: "lookup_unavailable", message: "Postcode lookup unavailable." }, { status: 502 });
  }
}

function clampInt(raw: string | null, min: number, max: number, fallback: number): number {
  const n = Number.parseInt(raw ?? "", 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}
