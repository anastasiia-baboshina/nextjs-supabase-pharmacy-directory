import { PharmacyCard, type PharmacyCardProps } from "./pharmacy-card";

export function PharmacyList({ items }: { items: PharmacyCardProps[] }) {
  return (
    <ul className="space-y-3">
      {items.map((p) => (
        <PharmacyCard key={p.pharmacy.id} {...p} />
      ))}
    </ul>
  );
}
