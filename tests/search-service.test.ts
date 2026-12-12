import { describe, expect, it, vi } from "vitest";
import type { PharmacyWithDistance } from "@/domain/pharmacy";
import type { PostcodeResolver } from "@/domain/ports";
import { searchNearPostcode } from "@/services/search-service";
import { createPostcodesIoResolver } from "@/services/postcodes-io";

const ph = (id: string, d: number): PharmacyWithDistance => ({
  id, odsCode: id, slug: id, name: id, addressLine1: "", addressLine2: "", town: "", county: "",
  postcode: "M1 1AE", phone: null, areaSlug: "x", latitude: 53, longitude: -2, openingHours: null, distanceMetres: d,
});

const found: PostcodeResolver = {
  resolve: async () => ({ status: "found", location: { latitude: 53.48, longitude: -2.24 }, country: "England" }),
};

describe("searchNearPostcode", () => {
  it("normalises the postcode, resolves it and asks the repository for the nearest branches", async () => {
    const nearest = vi.fn().mockResolvedValue([ph("a", 100), ph("b", 400), ph("c", 900)]);
    const res = await searchNearPostcode("m1 1ae", { repository: { nearest }, resolver: found });
    expect(res.kind).toBe("ok");
    if (res.kind !== "ok") return;
    expect(res.postcode).toBe("M1 1AE");
    expect(nearest).toHaveBeenCalledWith({ latitude: 53.48, longitude: -2.24 }, { radiusMetres: 8000, limit: 20, onlyWithHours: false });
    expect(res.results.map((r) => r.id)).toEqual(["a", "b", "c"]);
  });

  it("handles an invalid postcode without calling anything", async () => {
    const nearest = vi.fn();
    const resolve = vi.fn();
    const res = await searchNearPostcode("not a postcode", { repository: { nearest }, resolver: { resolve } });
    expect(res).toEqual({ kind: "invalid_postcode" });
    expect(resolve).not.toHaveBeenCalled();
    expect(nearest).not.toHaveBeenCalled();
  });

  it("handles a well-formed postcode that does not exist", async () => {
    const res = await searchNearPostcode(
      "ZZ99 9ZZ",
      { repository: { nearest: vi.fn() }, resolver: { resolve: async () => ({ status: "not_found" }) } },
    );
    expect(res).toEqual({ kind: "postcode_not_found", postcode: "ZZ99 9ZZ" });
  });

  it("degrades gracefully and reports when postcodes.io is down", async () => {
    const reportError = vi.fn();
    const res = await searchNearPostcode("M1 1AE", {
      repository: { nearest: vi.fn() },
      resolver: { resolve: async () => { throw new Error("boom"); } },
      reportError,
    });
    expect(res.kind).toBe("lookup_unavailable");
    expect(reportError).toHaveBeenCalledOnce();
  });
});

describe("postcodes.io resolver", () => {
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
  it("maps 404 to not_found and 200 to coordinates", async () => {
    const ok = createPostcodesIoResolver(async () => json(200, { status: 200, result: { latitude: 1, longitude: 2, country: "England" } }));
    expect(await ok.resolve("M1 1AE")).toEqual({ status: "found", location: { latitude: 1, longitude: 2 }, country: "England" });
    const missing = createPostcodesIoResolver(async () => json(404, { status: 404, error: "Postcode not found" }));
    expect(await missing.resolve("ZZ99 9ZZ")).toEqual({ status: "not_found" });
    const down = createPostcodesIoResolver(async () => json(500, {}));
    await expect(down.resolve("M1 1AE")).rejects.toThrow(/HTTP 500/);
  });
});

import { isPlausibleUkLocation, searchNearCoordinates } from "@/services/search-service";

describe("searchNearCoordinates (use my location)", () => {
  const repo = { nearest: vi.fn(async () => []) };

  it("searches around the coordinates", async () => {
    const out = await searchNearCoordinates({ latitude: 53.48, longitude: -2.24 }, { repository: repo }, { radiusMetres: 3000, limit: 5 });
    expect(out.kind).toBe("ok");
    expect(repo.nearest).toHaveBeenCalledWith({ latitude: 53.48, longitude: -2.24 }, { radiusMetres: 3000, limit: 5, onlyWithHours: false });
  });

  it.each([
    [{ latitude: 40.7, longitude: -74 }],
    [{ latitude: Number.NaN, longitude: -2 }],
    [{ latitude: 53, longitude: Number.POSITIVE_INFINITY }],
  ])("rejects locations outside the UK / garbage: %j", async (origin) => {
    repo.nearest.mockClear();
    expect((await searchNearCoordinates(origin, { repository: repo })).kind).toBe("outside_england");
    expect(repo.nearest).not.toHaveBeenCalled();
  });

  it("accepts London and the Isle of Man", () => {
    expect(isPlausibleUkLocation({ latitude: 51.5, longitude: -0.12 })).toBe(true);
    expect(isPlausibleUkLocation({ latitude: 54.15, longitude: -4.48 })).toBe(true);
  });
});
