import Link from "next/link";
import type { Area } from "@/domain/pharmacy";

/** `grid`: boxed chips (home). `columns`: compact multi-column list (all areas). */
export function AreaLinks({ areas, layout = "grid" }: { areas: Area[]; layout?: "grid" | "columns" }) {
  if (layout === "columns") {
    return (
      <ul className="columns-2 gap-6 text-sm sm:columns-3">
        {areas.map((a) => (
          <li key={a.slug} className="mb-1">
            <Link href={`/area/${a.slug}`} className="text-brand-text hover:underline">
              {a.name}
            </Link>{" "}
            <span className="text-faint">({a.pharmacyCount})</span>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {areas.map((a) => (
        <li key={a.slug}>
          <Link
            href={`/area/${a.slug}`}
            className="block rounded-md border border-line bg-surface px-3 py-2 text-sm hover:border-brand"
          >
            {a.name} <span className="text-faint">({a.pharmacyCount})</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
