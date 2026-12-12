/** Original store-style glyphs, drawn in currentColor so they follow the theme. */
export function StoreGlyph({ store }: { store: "app-store" | "google-play" }) {
  return store === "app-store" ? (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="m8.5 16.5 5.5-9.5M10.5 7l5 9.5M7.5 13.5h9" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3.8v16.4a.6.6 0 0 0 .9.5l13.2-8.2a.6.6 0 0 0 0-1L6.9 3.3a.6.6 0 0 0-.9.5Z" />
      <path d="m6.2 4 8.3 8-8.3 8" />
    </svg>
  );
}

/** Fixed colours for the favicon / touch icon (no CSS variables there). Match the logo tile and cross. */
export const ICON_TILE = "#0e3b3a";
export const ICON_CROSS = "#4ade80";
