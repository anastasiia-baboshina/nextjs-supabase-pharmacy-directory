import * as Sentry from "@sentry/nextjs";
import { NextResponse } from "next/server";
import { AREA_PAGE_SIZE } from "@/config/pagination";
import { getPharmacyRepository } from "@/data/gateway";

export const runtime = "nodejs";

/** GET /api/areas/{slug}/pharmacies?page=N: one A-Z page of an area (used by "Show more"). */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = Number(new URL(request.url).searchParams.get("page") ?? "1");
  if (!/^[a-z0-9-]{1,80}$/.test(slug) || !Number.isInteger(page) || page < 1 || page > 500) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  try {
    const listing = await getPharmacyRepository().listByArea(slug, { page, pageSize: AREA_PAGE_SIZE });
    return NextResponse.json(listing, { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" } });
  } catch (err) {
    Sentry.captureException(err);
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
