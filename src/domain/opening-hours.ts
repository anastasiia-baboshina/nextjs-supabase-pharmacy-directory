import OpeningHours from "opening_hours";

/**
 * Opening hours arrive as OpenStreetMap `opening_hours` strings, e.g.
 * "Mo-Fr 09:00-13:00,14:00-18:00; Sa 09:00-13:00; Su off".
 * This module turns them into a weekly table and an "open now" flag.
 *
 * The library works in the *process* time zone, so we never rely on it: we build every Date from
 * wall-clock numbers (year, month, ...), which makes results identical on a UTC server and in London.
 */

export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export type DayName = (typeof DAY_NAMES)[number];

export interface WeeklyHours {
  days: { day: DayName; ranges: { opens: string; closes: string }[] }[];
}

const pad = (n: number) => String(n).padStart(2, "0");

function tryParse(raw: string): OpeningHours | null {
  try {
    return new OpeningHours(raw);
  } catch {
    return null; // the library throws strings for invalid input
  }
}

/** A Monday in January (no daylight-saving edge cases) used as the reference week. */
const REF_MONDAY = { y: 2026, m: 0, d: 5 };

export function parseWeeklyHours(raw: string): WeeklyHours | null {
  const oh = tryParse(raw);
  if (!oh) return null;
  const days: WeeklyHours["days"] = [];
  let anyOpen = false;
  for (let i = 0; i < 7; i++) {
    const start = new Date(REF_MONDAY.y, REF_MONDAY.m, REF_MONDAY.d + i, 0, 0, 0);
    const end = new Date(REF_MONDAY.y, REF_MONDAY.m, REF_MONDAY.d + i + 1, 0, 0, 0);
    const ranges = oh
      .getOpenIntervals(start, end) // cropped to this day, so overnight hours split cleanly
      .map(([from, to]) => ({
        opens: `${pad(from.getHours())}:${pad(from.getMinutes())}`,
        closes: to.getTime() >= end.getTime() ? "24:00" : `${pad(to.getHours())}:${pad(to.getMinutes())}`,
      }));
    if (ranges.length) anyOpen = true;
    days.push({ day: DAY_NAMES[i] as DayName, ranges });
  }
  return anyOpen ? { days } : null;
}

/** Wall-clock time in London as a Date whose local fields equal London's clock. */
export function londonWallClock(now: Date): Date {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    year: "numeric", month: "numeric", day: "numeric",
    hour: "numeric", minute: "numeric", hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return new Date(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
}

/** true = open, false = closed, null = unknown / unparseable. */
export function isOpenNow(raw: string, now: Date = new Date()): boolean | null {
  const oh = tryParse(raw);
  if (!oh) return null;
  try {
    return oh.getState(londonWallClock(now));
  } catch {
    return null;
  }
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
