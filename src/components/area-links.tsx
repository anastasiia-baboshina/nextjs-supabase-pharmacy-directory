import Link from "next/link";
import type { Area } from "@/domain/pharmacy";

/** `grid`: boxed links with counts (home). `columns`: compact multi-column list (all areas). */
export function AreaLinks({ areas, layout = "grid" }: { areas: Area[]; layout?: "grid" | "columns" }) {
  if (layout === "columns") {
    return (
      <ul className="columns-2 gap-8 text-sm sm:columns-3 lg:columns-4">
        {areas.map((a) => (
          <li key={a.slug} className="mb-1.5 break-inside-avoid">
            <Link href={`/area/${a.slug}`} className="rounded font-medium hover:text-primary hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
              {a.name}
            </Link>{" "}
            <span className="text-muted-foreground tabular-nums">{a.pharmacyCount}</span>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {areas.map((a) => (
        <li key={a.slug}>
          <Link
            href={`/area/${a.slug}`}
            className="flex items-baseline justify-between gap-2 rounded-xl border bg-card px-4 py-3 shadow-xs transition-colors outline-none hover:border-primary/40 hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="font-semibold">{a.name}</span>
            <span className="text-sm text-muted-foreground tabular-nums">{a.pharmacyCount}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
