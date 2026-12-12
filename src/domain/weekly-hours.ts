/**
 * Pure helpers over the weekly opening-hours table. Kept apart from `opening-hours.ts` (which wraps the large
 * `opening_hours` parser) so client components can import these without shipping the parser to the browser.
 */

export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export type DayName = (typeof DAY_NAMES)[number];

export interface WeeklyHours {
  days: { day: DayName; ranges: { opens: string; closes: string }[] }[];
}


export function formatRanges(ranges: { opens: string; closes: string }[]): string {
  return ranges.length ? ranges.map((r) => `${r.opens}–${r.closes}`).join(", ") : "Closed";
}

/** Open/closed from the weekly table and London's clock. Ranges are "HH:MM"; "24:00" means midnight. */
export function openFromWeekly(weekly: WeeklyHours, now: Date): boolean {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const minutes = Number(get("hour")) * 60 + Number(get("minute"));
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const today = weekly.days.find((d) => d.day === get("weekday"));
  return Boolean(today?.ranges.some((r) => minutes >= toMin(r.opens) && minutes < (toMin(r.closes) || 24 * 60)));
}
