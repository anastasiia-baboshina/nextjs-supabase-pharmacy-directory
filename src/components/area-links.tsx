import Link from "next/link";
import type { Area } from "@/domain/pharmacy";

/** `grid`: boxed links with counts (home). `columns`: compact multi-column list (all areas). */
export function AreaLinks({ areas, layout = "grid" }: { areas: Area[]; layout?: "grid" | "columns" }) {
  if (layout === "columns") {
    // A-Z: letter index at the top (anchors, no JS) and areas grouped under their letter.
    const groups = new Map<string, Area[]>();
    for (const a of [...areas].sort((x, y) => x.name.localeCompare(y.name))) {
      const letter = (a.name[0] ?? "#").toUpperCase();
      groups.set(letter, [...(groups.get(letter) ?? []), a]);
    }
    return (
      <div>
        <nav aria-label="Jump to letter" className="sm:sticky sm:top-16 z-30 -mx-4 mb-6 flex flex-wrap gap-1 border-b bg-background px-4 py-2">
          {[...groups.keys()].map((l) => (
            <a
              key={l}
              href={`#letter-${l}`}
              className="inline-flex size-8 items-center justify-center rounded-lg text-sm font-bold transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {l}
            </a>
          ))}
        </nav>
        <div className="space-y-8">
          {[...groups].map(([letter, list]) => (
            <section key={letter} id={`letter-${letter}`} aria-labelledby={`h-${letter}`} className="scroll-mt-32">
              <h2 id={`h-${letter}`} className="mb-2 text-2xl font-extrabold text-primary">
                {letter}
              </h2>
              <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={`/area/${a.slug}`}
                      className="flex items-baseline justify-between gap-3 rounded-lg px-2 py-2 transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <span className="font-medium">{a.name}</span>
                      <span className="text-sm text-muted-foreground tabular-nums">{a.pharmacyCount}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {areas.map((a) => (
        <li key={a.slug}>
          <Link
            href={`/area/${a.slug}`}
            className="flex items-center justify-between gap-2 rounded-xl border bg-card px-4 py-3 transition-colors outline-none hover:border-primary/40 hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="font-semibold">{a.name}</span>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground tabular-nums">{a.pharmacyCount}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
