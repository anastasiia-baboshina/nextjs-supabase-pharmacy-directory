import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { scanDirectory } from "../scripts/bundle-scan-lib";
import type { Pharmacy } from "@/domain/pharmacy";
import { pharmacyJsonLd, serializeJsonLd } from "@/seo/structured-data";

const p: Pharmacy = {
  id: "1", odsCode: "FA019", slug: "galexa-pharmacy-fa019", name: "Galexa Pharmacy",
  addressLine1: "61 Annesley Road", addressLine2: "Hucknall", town: "Nottingham", county: "",
  postcode: "NG15 7DR", phone: "01159 638700", areaSlug: "nottingham", latitude: 53.04, longitude: -1.2, openingHours: "Mo-Fr 08:30-13:00,14:00-18:00; Sa 08:30-13:00",
};

describe("JSON-LD", () => {
  it("emits a schema.org Pharmacy with address and geo", () => {
    const ld = pharmacyJsonLd(p, "https://example.com");
    expect(ld["@type"]).toBe("Pharmacy");
    expect(ld.url).toBe("https://example.com/pharmacy/galexa-pharmacy-fa019");
    expect(ld.address.postalCode).toBe("NG15 7DR");
    expect(ld).toHaveProperty("geo.latitude", 53.04);
  });
  it("cannot break out of the script tag", () => {
    expect(serializeJsonLd({ name: "</script><script>alert(1)</script>" })).not.toContain("<");
  });
});

describe("bundle scan", () => {
  const dir = mkdtempSync(join(tmpdir(), "scan-"));
  mkdirSync(join(dir, "chunks"));
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const jwt = (role: string) => `${b64({ alg: "HS256" })}.${b64({ role })}.signaturesignature`;

  it("passes for a bundle with only the anon key", () => {
    writeFileSync(join(dir, "chunks", "ok.js"), `var k="${jwt("anon")}";`);
    expect(scanDirectory(dir)).toEqual([]);
  });
  it("catches a service_role JWT, the env var name and an exact secret", () => {
    writeFileSync(join(dir, "chunks", "bad1.js"), `var k="${jwt("service_role")}";`);
    writeFileSync(join(dir, "chunks", "bad2.js"), `process.env.SUPABASE_SERVICE_ROLE_KEY`);
    writeFileSync(join(dir, "chunks", "bad3.js"), `x="my-opaque-secret-value-123456"`);
    const rules = scanDirectory(dir, ["my-opaque-secret-value-123456"]).map((f) => f.rule);
    expect(rules).toEqual(
      expect.arrayContaining([
        "contains a JWT with role=service_role",
        "mentions SUPABASE_SERVICE_ROLE_KEY",
        "contains the configured secret value",
      ]),
    );
  });
});
