import Link from "next/link";
import { formatAddress, formatDistance } from "@/domain/format";
import { googleMapsUrl } from "@/domain/maps";
import type { Pharmacy } from "@/domain/pharmacy";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
import { ExternalLink } from "./ui/external-link";

export interface PharmacyCardProps {
  pharmacy: Pharmacy;
  distanceMetres?: number;
  /** true/false = open/closed right now, null/undefined = not shown. Computed by the page, not here. */
  openNow?: boolean | null;
}

/** Presentational only: everything it shows comes from props. */
export function PharmacyCard({ pharmacy, distanceMetres, openNow }: PharmacyCardProps) {
  return (
    <Card as="li">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">
            <Link href={`/pharmacy/${pharmacy.slug}`} className="text-brand-text hover:underline">
              {pharmacy.name}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-muted">{formatAddress(pharmacy)}</p>
          {pharmacy.phone && <p className="mt-1 text-sm text-muted">Tel: {pharmacy.phone}</p>}
          <p className="mt-2 flex flex-wrap items-center gap-3 text-sm">
            {openNow !== null && openNow !== undefined && (
              <Badge tone={openNow ? "success" : "quiet"}>{openNow ? "Open now" : "Closed now"}</Badge>
            )}
            {pharmacy.openingHours && (openNow === null || openNow === undefined) && (
              <span className="text-xs text-faint">Opening hours available</span>
            )}
            <ExternalLink href={googleMapsUrl(pharmacy)}>Google Maps</ExternalLink>
          </p>
        </div>
        {distanceMetres !== undefined && <Badge tone="brand">{formatDistance(distanceMetres)}</Badge>}
      </div>
    </Card>
  );
}
