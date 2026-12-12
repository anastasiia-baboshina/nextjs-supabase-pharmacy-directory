"use client";

import { useEffect, useState } from "react";
import { formatRanges, type WeeklyHours } from "@/domain/opening-hours";
import { cn } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";

function londonWeekday(): string {
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "Europe/London" }).format(new Date());
}

/**
 * Weekly opening hours. Today's row is highlighted. The page is statically generated, so "today" is worked
 * out in the browser (after hydration) instead of being baked in and going stale.
 * Pass `today` to fix it (used by Storybook).
 */
export function HoursTable({ weekly, today: fixedToday }: { weekly: WeeklyHours; today?: string }) {
  const [today, setToday] = useState<string | null>(fixedToday ?? null);
  useEffect(() => {
    if (!fixedToday) setToday(londonWeekday());
  }, [fixedToday]);

  return (
    <div>
      <Card className="max-w-md overflow-hidden">
        <table className="w-full text-sm">
          <caption className="sr-only">Opening hours</caption>
          <tbody>
            {weekly.days.map((d) => {
              const isToday = d.day === today;
              const text = formatRanges(d.ranges);
              return (
                <tr key={d.day} aria-current={isToday ? "date" : undefined} className={cn("border-b last:border-0", isToday && "bg-accent font-semibold")}>
                  <th scope="row" className="px-4 py-2.5 text-left font-[inherit]">
                    {d.day} {isToday && <Badge className="ml-1.5 align-middle">Today</Badge>}
                  </th>
                  <td className={cn("px-4 py-2.5 text-right tabular-nums", text === "Closed" && !isToday && "text-muted-foreground")}>{text}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      <p className="mt-3 max-w-md text-xs leading-relaxed text-muted-foreground">
        Hours © OpenStreetMap contributors (ODbL). They can be out of date or differ on bank holidays, so check with the pharmacy.
      </p>
    </div>
  );
}
