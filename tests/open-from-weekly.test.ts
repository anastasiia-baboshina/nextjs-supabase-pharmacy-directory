import { describe, expect, it } from "vitest";
import { openFromWeekly, type WeeklyHours } from "@/domain/opening-hours";

const week: WeeklyHours = {
  days: (["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const).map((day) => ({
    day,
    ranges: day === "Sunday" ? [] : [{ opens: "09:00", closes: day === "Saturday" ? "24:00" : "17:30" }],
  })),
};

describe("openFromWeekly (London clock)", () => {
  it("is open inside the range and closed outside", () => {
    expect(openFromWeekly(week, new Date("2026-01-07T12:00:00Z"))).toBe(true); // Wed 12:00
    expect(openFromWeekly(week, new Date("2026-01-07T08:30:00Z"))).toBe(false); // before opening
    expect(openFromWeekly(week, new Date("2026-01-07T17:30:00Z"))).toBe(false); // closing minute
  });
  it("handles Sunday closed and 24:00 closing", () => {
    expect(openFromWeekly(week, new Date("2026-01-11T12:00:00Z"))).toBe(false);
    expect(openFromWeekly(week, new Date("2026-01-10T23:30:00Z"))).toBe(true);
  });
  it("uses London time in summer (BST)", () => {
    expect(openFromWeekly(week, new Date("2026-07-08T08:30:00Z"))).toBe(true); // 09:30 BST
  });
});
