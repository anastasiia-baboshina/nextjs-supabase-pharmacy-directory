import { NextResponse } from "next/server";
import { z } from "zod";
import { getPharmacyRepository } from "@/data/gateway";
import { searchInBounds } from "@/services/map-search";

export const runtime = "nodejs";

const query = z.object({
  south: z.coerce.number(),
  west: z.coerce.number(),
  north: z.coerce.number(),
  east: z.coerce.number(),
  open: z.enum(["1"]).optional(),
  hours: z.enum(["1"]).optional(),
});

/** GET /api/pharmacies/in-bounds?south=&west=&north=&east=[&open=1][&hours=1]: pharmacies in the visible map area. */
export async function GET(request: Request) {
  const parsed = query.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return NextResponse.json({ error: "invalid_bounds" }, { status: 400 });
  const { open, hours, ...bounds } = parsed.data;
  const result = await searchInBounds(bounds, { repository: getPharmacyRepository() }, { openNow: open === "1", onlyWithHours: hours === "1" });
  if (result.kind === "invalid") return NextResponse.json({ error: "invalid_bounds" }, { status: 400 });
  return NextResponse.json(result, { headers: { "Cache-Control": "public, max-age=30, s-maxage=60" } });
}
