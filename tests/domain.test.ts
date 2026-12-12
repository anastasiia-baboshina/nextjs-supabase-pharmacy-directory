import { describe, expect, it } from "vitest";
import { formatDistance } from "@/domain/format";
import { normalisePostcode } from "@/domain/postcode";
import { slugify, titleCase } from "@/domain/text";

describe("normalisePostcode", () => {
  it.each([
    ["sw1a1aa", "SW1A 1AA"],
    [" M1  1ae ", "M1 1AE"],
    ["EC1A 1BB", "EC1A 1BB"],
    ["b337ye", "B33 7YE"],
  ])("accepts %s", (input, expected) => expect(normalisePostcode(input)).toBe(expected));

  it.each(["", "12345", "hello", "SW1A", "SW1A 1AAA", "1AA SW1A", "M1 1A"])("rejects %j", (input) =>
    expect(normalisePostcode(input)).toBeNull(),
  );
});

describe("text helpers", () => {
  it("slugifies", () => expect(slugify("St. Mary's & Sons Pharmacy")).toBe("st-marys-and-sons-pharmacy"));
  it("title-cases NHS capitals", () => {
    expect(titleCase("BOOTS UK LIMITED")).toBe("Boots UK Limited");
    expect(titleCase("ST. MARY'S (LONDON)")).toBe("St. Mary's (London)");
  });
  it("formats miles", () => {
    expect(formatDistance(50)).toBe("under 0.1 mi");
    expect(formatDistance(1609.344)).toBe("1.0 mi");
  });
});
