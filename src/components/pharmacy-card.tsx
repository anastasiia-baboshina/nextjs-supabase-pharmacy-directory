import Link from "next/link";
import { formatAddress, formatDistance } from "@/domain/format";
import type { Pharmacy } from "@/domain/pharmacy";

export function PharmacyCard({ pharmacy, distanceMetres }: { pharmacy: Pharmacy; distanceMetres?: number }) {
  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">
            <Link href={`/pharmacy/${pharmacy.slug}`} className="text-brand-700 hover:underline">
              {pharmacy.name}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-slate-600">{formatAddress(pharmacy)}</p>
          {pharmacy.phone && <p className="mt-1 text-sm text-slate-600">Tel: {pharmacy.phone}</p>}
        </div>
        {distanceMetres !== undefined && (
          <span className="shrink-0 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
            {formatDistance(distanceMetres)}
          </span>
        )}
      </div>
    </li>
  );
}
