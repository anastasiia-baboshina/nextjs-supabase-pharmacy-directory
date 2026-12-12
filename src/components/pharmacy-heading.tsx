"use client";

import { useEffect, useState } from "react";
import { openFromWeekly, type WeeklyHours } from "@/domain/opening-hours";
import { Badge } from "./ui/badge";
import { PharmacyCross } from "./ui/pharmacy-cross";
import { PageTitle } from "./ui/heading";

/**
 * Page title with the sign: a lit cross and "Open now" when open. The page is statically generated, so the status
 * is worked out in the browser after hydration (before that it shows the neutral state). `now` fixes it for Storybook.
 */
export function PharmacyHeading({ name, weekly, now }: { name: string; weekly: WeeklyHours | null; now?: Date }) {
  const [open, setOpen] = useState<boolean | null>(now && weekly ? openFromWeekly(weekly, now) : null);
  useEffect(() => {
    if (weekly && !now) setOpen(openFromWeekly(weekly, new Date()));
  }, [weekly, now]);
  const label = !weekly ? "Hours not listed" : open === null ? "Checking hours" : open ? "Open now" : "Closed now";
  return (
    <div className="mt-4 flex items-center gap-3">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted">
        <PharmacyCross lit={open === true} className="size-7" />
      </div>
      <div className="min-w-0">
        <PageTitle>{name}</PageTitle>
        <Badge className="mt-1.5" variant={open === true ? "success" : open === false ? "muted" : "outline"}>
          {label}
        </Badge>
      </div>
    </div>
  );
}
