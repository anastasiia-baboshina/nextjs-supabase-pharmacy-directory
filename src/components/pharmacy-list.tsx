import { cn } from "@/lib/utils";
import { PharmacyCard, type PharmacyCardProps } from "./pharmacy-card";

/** `columns` lays the cards out in two columns on wide screens (long browse lists). */
export function PharmacyList({ items, columns = false }: { items: PharmacyCardProps[]; columns?: boolean }) {
  return (
    <ul className={cn("gap-3", columns ? "grid md:grid-cols-2" : "space-y-3")}>
      {items.map((p) => (
        <PharmacyCard key={p.pharmacy.id} {...p} />
      ))}
    </ul>
  );
}
