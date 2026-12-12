import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/postcode-suggest/route";

const call = (q: string) => GET(new Request(`http://localhost/api/postcode-suggest?q=${encodeURIComponent(q)}`));

afterEach(() => vi.unstubAllGlobals());

describe("GET /api/postcode-suggest", () => {
  it("rejects junk without calling postcodes.io", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    for (const q of ["", "a", "M1 1AE; DROP TABLE", "../../etc/passwd", "x".repeat(40)]) {
      expect(await (await call(q)).json()).toEqual({ suggestions: [] });
    }
    expect(f).not.toHaveBeenCalled();
  });

  it("returns suggestions, capped at 6 strings", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ result: ["M1 1AA", "M1 1AB", 5, "M1 1AD", "M1 1AE", "M1 1AF", "M1 1AG", "M1 1AH"] }))));
    expect((await (await call("M1 1")).json()).suggestions).toHaveLength(6);
  });

  it("degrades to an empty list when postcodes.io fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("down"); }));
    expect(await (await call("M1")).json()).toEqual({ suggestions: [] });
  });
});
