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
    <div className="hidden items-center gap-2 xl:flex">
      {STORES.map((s) => (
        <button
          key={s.id}
          type="button"
          aria-disabled="true"
          aria-describedby={`soon-${s.id}`}
          className="group relative inline-flex h-9 cursor-not-allowed items-center gap-2 rounded-lg bg-foreground px-2.5 text-left text-background outline-none focus-visible:ring-3 focus-visible:ring-ring/50 "
        >
          <StoreGlyph store={s.id} />
          <span className="flex flex-col leading-none">
            <span className="text-[9px] opacity-80">{s.top}</span>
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
      ))}
    </div>
  );
}
