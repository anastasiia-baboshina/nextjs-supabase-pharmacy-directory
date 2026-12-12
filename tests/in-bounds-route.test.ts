import { describe, expect, it, vi } from "vitest";

vi.mock("@/data/gateway", () => ({ getPharmacyRepository: () => ({ inBounds: vi.fn().mockResolvedValue([]) }) }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

import { GET } from "@/app/api/pharmacies/in-bounds/route";

const call = (qs: string) => GET(new Request(`http://x/api/pharmacies/in-bounds?${qs}`));

describe("GET /api/pharmacies/in-bounds", () => {
  it("accepts valid bounds and sets cache headers", async () => {
    const res = await call("south=53.4&west=-2.3&north=53.5&east=-2.2");
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("s-maxage=60");
  });

  it.each(["south=&west=-2.3&north=53.5&east=-2.2", "south=abc&west=-2.3&north=53.5&east=-2.2", "south=53.4&west=-2.3&north=53.5", "south=53.6&west=-2.3&north=53.5&east=-2.2"])(
    "rejects %s",
    async (qs) => {
      expect((await call(qs)).status).toBe(400);
    },
  );
});
