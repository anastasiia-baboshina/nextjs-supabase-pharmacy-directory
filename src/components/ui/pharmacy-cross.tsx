import { cn } from "@/lib/utils";

/**
 * The green cross on a pharmacy sign. Lit = open now, dark = closed.
 * This is the design's one recurring motif: status is read from the sign, as on the high street.
 */
export function PharmacyCross({ lit = false, className }: { lit?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-6 transition-[filter,color] duration-300", lit ? "text-cross drop-shadow-[0_0_5px_var(--cross)]" : "text-muted-foreground/35", className)}>
      <path fill="currentColor" d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z" />
    </svg>
  );
}
