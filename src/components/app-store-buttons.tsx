import { Fragment } from "react";
import { StoreGlyph } from "./brand-logos";

/**
 * Decorative store buttons for the demo. There is no app, so they are not links: hovering (or focusing) shows
 * "Coming soon". The glyphs are simple original drawings in the usual badge format, not the stores' official
 * logos or badges.
 */
const STORES = [
  { id: "app-store", top: "Download on the", name: "App Store" },
  { id: "google-play", top: "Get it on", name: "Google Play" },
] as const;

export function AppStoreButtons() {
  return (
    <div
      className="hidden items-center rounded-xl border bg-muted xl:flex"
      role="group"
      aria-label="Mobile apps"
    >
      {STORES.map((s, i) => (
        <Fragment key={s.id}>
          {i > 0 && <span aria-hidden="true" className="h-10 w-px bg-border" />}
          <button
            type="button"
            aria-disabled="true"
            aria-describedby={`soon-${s.id}`}
            className="group relative inline-flex h-10 cursor-not-allowed items-center gap-2 px-3.5 first:rounded-l-[11px] last:rounded-r-[11px] text-left text-foreground outline-none transition-colors hover:bg-card focus-visible:ring-inset focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <span className="text-primary">
              <StoreGlyph store={s.id} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[9px] text-muted-foreground">{s.top}</span>
              <span className="text-[13px] font-semibold">{s.name}</span>
            </span>
            <span
              id={`soon-${s.id}`}
              role="tooltip"
              className="pointer-events-none absolute top-full left-1/2 z-50 mt-2 -translate-x-1/2 rounded-md border bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              Coming soon
            </span>
          </button>
        </Fragment>
      ))}
    </div>
  );
}
