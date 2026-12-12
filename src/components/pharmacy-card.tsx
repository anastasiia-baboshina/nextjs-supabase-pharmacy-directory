import { Crosshair, MapPin, Navigation, Phone } from "lucide-react";
import Link from "next/link";
import { formatAddress, formatDistance } from "@/domain/format";
import { googleMapsDirectionsUrl } from "@/domain/maps";
import type { Pharmacy } from "@/domain/pharmacy";
import { cn } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { buttonVariants } from "./ui/button";
import { PharmacyCross } from "./ui/pharmacy-cross";

export interface PharmacyCardProps {
  pharmacy: Pharmacy;
  distanceMetres?: number;
  /** true/false = open/closed right now, null/undefined = unknown. Computed by the page, not here. */
  openNow?: boolean | null;
  /** When set, a "Show on map" button is shown (map views). */
  onShowOnMap?: () => void;
}

const actionClass = cn(buttonVariants({ variant: "outline", size: "sm" }), "relative z-10 flex-1 sm:flex-none");

/** Presentational only. The name link covers the whole card; the action buttons sit above it. */
export function PharmacyCard({ pharmacy, distanceMetres, openNow, onShowOnMap }: PharmacyCardProps) {
  const known = openNow !== null && openNow !== undefined;
  return (
    <li className="group relative flex gap-4 rounded-xl border bg-card p-4 shadow-xs transition-colors focus-within:ring-3 focus-within:ring-ring/40 hover:border-primary/40">
      <div className={cn("mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full", openNow === true ? "bg-success-soft" : "bg-muted")}>
        <PharmacyCross lit={openNow === true} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg leading-snug font-bold tracking-tight">
            <Link href={`/pharmacy/${pharmacy.slug}`} className="outline-none after:absolute after:inset-0 after:rounded-xl group-hover:text-primary">
              {pharmacy.name}
            </Link>
          </h3>
          {distanceMetres !== undefined && (
            <span className="shrink-0 pt-1 text-sm font-semibold tabular-nums text-muted-foreground">{formatDistance(distanceMetres)}</span>
          )}
        </div>
        <p className="mt-1 flex items-start gap-1.5 text-sm text-muted-foreground">
          <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          {formatAddress(pharmacy)}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {known && <Badge variant={openNow ? "success" : "muted"}>{openNow ? "Open now" : "Closed now"}</Badge>}
          {!known && <Badge variant="outline">{pharmacy.openingHours ? "Opening hours listed" : "Hours not listed"}</Badge>}
          <div className="flex w-full flex-wrap gap-2 sm:ml-auto sm:w-auto">
          {onShowOnMap && (
            <button type="button" onClick={onShowOnMap} className={actionClass}>
              <Crosshair /> Show on map
            </button>
          )}
          {pharmacy.phone && (
            <a href={`tel:${pharmacy.phone.replace(/\s+/g, "")}`} className={actionClass}>
              <Phone /> Call
            </a>
          )}
          <a href={googleMapsDirectionsUrl(pharmacy)} target="_blank" rel="noopener noreferrer" className={actionClass}>
            <Navigation /> Directions<span className="sr-only"> (opens in a new tab)</span>
          </a>
          </div>
        </div>
      </div>
    </li>
  );
}
