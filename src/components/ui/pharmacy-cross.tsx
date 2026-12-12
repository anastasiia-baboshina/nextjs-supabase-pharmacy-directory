import { cn } from "@/lib/utils";

const CROSS_PATH = "M9 2h6v7h7v6h-7v7H9v-7H2V9h7z";

/**
 * The green cross on a pharmacy sign. Lit = open now (solid green), dark = closed (muted).
 * The design's one recurring motif: status is read from the sign, as on the high street. Crisp edges, no glow.
 */
export function PharmacyCross({ lit = false, className }: { lit?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-6 transition-colors duration-300", lit ? "text-cross" : "text-muted-foreground/35", className)}>
      <path fill="currentColor" d={CROSS_PATH} />
    </svg>
  );
}

/** The site logo: a deep teal tile with a green cross, so the two never blend into the page. Sharp at every size. */
export function PharmacyLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8", className)}>
      <rect width="32" height="32" rx="8" fill="var(--hero)" />
      <rect x="0.5" y="0.5" width="31" height="31" rx="7.5" fill="none" stroke="var(--hero-muted)" strokeOpacity="0.35" />
      <path fill="var(--cross)" transform="translate(4 4) scale(0.9167)" d={CROSS_PATH} />
    </svg>
  );
}
