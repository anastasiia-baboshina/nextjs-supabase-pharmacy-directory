import { Crosshair, MapPin, Navigation, Phone } from "lucide-react";
import Link from "next/link";
import { formatAddress, formatDistance } from "@/domain/format";
import { googleMapsDirectionsUrl } from "@/domain/maps";
import type { Pharmacy } from "@/domain/pharmacy";
import { cn } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { PharmacyCross } from "./ui/pharmacy-cross";

export interface PharmacyCardProps {
  pharmacy: Pharmacy;
  distanceMetres?: number;
  /** true/false = open/closed right now, null/undefined = unknown. Computed by the page, not here. */
  openNow?: boolean | null;
  /** When set, a "Show on map" button is shown (map views). */
  onShowOnMap?: () => void;
}

const iconAction =
  "relative z-10 inline-flex size-9 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/40 [&_svg]:size-4";

/** Presentational only. The name link covers the whole card; the action buttons sit above it. */
export function PharmacyCard({ pharmacy, distanceMetres, openNow, onShowOnMap }: PharmacyCardProps) {
  const known = openNow !== null && openNow !== undefined;
  return (
    <li className="group relative flex gap-3.5 rounded-xl border bg-card p-4 shadow-xs transition-colors focus-within:ring-3 focus-within:ring-ring/40 hover:border-primary/40">
      <div className={cn("mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full", openNow === true ? "bg-success-soft" : "bg-muted")}>
        <PharmacyCross lit={openNow === true} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base leading-snug font-bold tracking-tight sm:text-lg">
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
        <div className="mt-3 flex items-center justify-between gap-2">
          {known ? <Badge variant={openNow ? "success" : "muted"}>{openNow ? "Open now" : "Closed now"}</Badge> : <Badge variant="outline">{pharmacy.openingHours ? "Opening hours listed" : "Hours not listed"}</Badge>}
          <div className="flex gap-1.5">
            {onShowOnMap && (
              <button type="button" onClick={onShowOnMap} aria-label={`Show ${pharmacy.name} on map`} title="Show on map" className={iconAction}>
                <Crosshair />
              </button>
            )}
            {pharmacy.phone && (
              <a href={`tel:${pharmacy.phone.replace(/\s+/g, "")}`} aria-label={`Call ${pharmacy.name}`} title="Call" className={iconAction}>
                <Phone />
              </a>
            )}
            <a href={googleMapsDirectionsUrl(pharmacy)} target="_blank" rel="noopener noreferrer" aria-label={`Directions to ${pharmacy.name}`} title="Directions" className={iconAction}>
              <Navigation />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
    </li>
  );
}
