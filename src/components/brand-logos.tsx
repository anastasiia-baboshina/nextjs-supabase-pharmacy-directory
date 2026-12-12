/** Original store-style glyphs (raw colours live here by design; see design-tokens test). */
export function StoreGlyph({ store }: { store: "app-store" | "google-play" }) {
  return store === "app-store" ? (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0">
      <rect width="24" height="24" rx="6" fill="#3b82f6" />
      <path d="M8 17.5 14 6.5M10.5 6.5l6 11M7 14.5h10" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0">
      <path d="M5 3.5v17l8.5-8.5z" fill="#22c55e" />
      <path d="M5 3.5 16 9.5l-2.5 2.5z" fill="#3b82f6" />
      <path d="M5 20.5 16 14.5l-2.5-2.5z" fill="#ef4444" />
      <path d="m16 9.5 3 1.7c.9.5.9 1.6 0 2.1L16 14.5 13.5 12z" fill="#facc15" />
    </svg>
  );
}
