import { beforeEach, describe, expect, it, vi } from "vitest";

// Route-level smoke test: real route handler + real search service, fake data gateway.
const nearest = vi.fn();
const resolve = vi.fn();
vi.mock("@/data/gateway", () => ({
  getPharmacyRepository: () => ({ nearest }),
  getPostcodeResolver: () => ({ resolve }),
}));

import { GET } from "@/app/api/pharmacies/nearest/route";

const call = (qs: string) => GET(new Request(`http://localhost/api/pharmacies/nearest?${qs}`));

describe("GET /api/pharmacies/nearest", () => {
  beforeEach(() => {
    nearest.mockReset();
    resolve.mockReset();
  });

  it("200 with results for a valid postcode", async () => {
    resolve.mockResolvedValue({ status: "found", location: { latitude: 53.4, longitude: -2.2 }, country: "England" });
    nearest.mockResolvedValue([{ id: "1", name: "A", distanceMetres: 120 }]);
    const res = await call("postcode=M1%201AE&limit=5");
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.postcode).toBe("M1 1AE");
    expect(body.results).toHaveLength(1);
    expect(nearest).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ limit: 5 }));
  });

  it("passes hours=1 through as onlyWithHours", async () => {
    resolve.mockResolvedValue({ status: "found", location: { latitude: 53.4, longitude: -2.2 }, country: "England" });
    nearest.mockResolvedValue([]);
    await call("postcode=M1%201AE&hours=1");
    expect(nearest).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ onlyWithHours: true }));
    await call("postcode=M1%201AE");
    expect(nearest).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ onlyWithHours: false }));
  });

  it("400 for an invalid postcode, 404 for an unknown one", async () => {
    expect((await call("postcode=nope")).status).toBe(400);
    expect((await call("")).status).toBe(400);
    resolve.mockResolvedValue({ status: "not_found" });
    expect((await call("postcode=ZZ99%209ZZ")).status).toBe(404);
  });

  it("502 when the postcode service is down", async () => {
    resolve.mockRejectedValue(new Error("down"));
    expect((await call("postcode=M1%201AE")).status).toBe(502);
  });
});
