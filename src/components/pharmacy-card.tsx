import Link from "next/link";
import { formatAddress, formatDistance } from "@/domain/format";
import { googleMapsUrl } from "@/domain/maps";
import { isOpenNow } from "@/domain/opening-hours";
import type { Pharmacy } from "@/domain/pharmacy";

export function PharmacyCard({ pharmacy, distanceMetres }: { pharmacy: Pharmacy; distanceMetres?: number }) {
  // Only computed where the page is rendered per request (search); cached pages pass no distance.
  const open = distanceMetres !== undefined && pharmacy.openingHours ? isOpenNow(pharmacy.openingHours) : null;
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
          <p className="mt-2 flex flex-wrap items-center gap-3 text-sm">
            {open !== null && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${open ? "bg-green-100 text-green-800" : "bg-slate-200 text-slate-700"}`}
              >
                {open ? "Open now" : "Closed now"}
              </span>
            )}
            {pharmacy.openingHours && open === null && <span className="text-xs text-slate-500">Opening hours available</span>}
            <a
              href={googleMapsUrl(pharmacy)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-700 hover:underline"
            >
              Google Maps ↗
            </a>
          </p>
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
