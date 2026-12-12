import { MapPin, Navigation, Phone, Star } from "lucide-react";
import { formatAddress } from "@/domain/format";
import { googleMapsDirectionsUrl, googleMapsUrl } from "@/domain/maps";
import type { Pharmacy } from "@/domain/pharmacy";
import { cn } from "@/lib/utils";
import { buttonVariants } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { GoogleMapsLogo, OpenStreetMapLogo } from "./ui/brand-logos";
import { Field, FieldList } from "./ui/field-list";

function telHref(phone: string) {
  return `tel:${phone.replace(/\s+/g, "")}`;
}

/** Primary actions. On phones they are pinned to the bottom of the screen so Call / Directions are always one tap away. */
export function PharmacyActions({ pharmacy: p }: { pharmacy: Pharmacy }) {
  const directions = (
    <a href={googleMapsDirectionsUrl(p)} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ size: "lg" }), "flex-1 md:flex-none")}>
      <Navigation /> Directions<span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
  const call = p.phone ? (
    <a href={telHref(p.phone)} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "flex-1 md:flex-none")}>
      <Phone /> Call
    </a>
  ) : null;
  return (
    <>
      <div className="hidden gap-3 md:flex">
        {directions}
        {call}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t bg-background/95 p-3 backdrop-blur md:hidden">
        {directions}
        {call}
      </div>
    </>
  );
}

export function PharmacyDetails({ pharmacy: p }: { pharmacy: Pharmacy }) {
  return (
    <Card>
      <CardContent className="p-5">
        <FieldList>
          <Field label="Address">
            <span className="flex items-start gap-1.5">
              <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted-foreground" />
              {formatAddress(p)}
            </span>
          </Field>
          <Field label="Phone">
            {p.phone ? (
              <a href={telHref(p.phone)} className="text-primary underline-offset-4 hover:underline">
                {p.phone}
              </a>
            ) : (
              <span className="font-normal text-muted-foreground">Not listed</span>
            )}
          </Field>
          <Field label="Open in maps" className="sm:col-span-2">
            <span className="inline-flex divide-x overflow-hidden rounded-lg border bg-card text-sm font-semibold">
              <a href={googleMapsUrl(p)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 whitespace-nowrap px-3 py-2 transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset">
                <GoogleMapsLogo className="size-5" />
                Google Maps
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              {p.latitude !== null && p.longitude !== null && (
                <a
                  href={`https://www.openstreetmap.org/?mlat=${p.latitude}&mlon=${p.longitude}#map=17/${p.latitude}/${p.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 whitespace-nowrap px-3 py-2 transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
                >
                  <OpenStreetMapLogo className="size-5" />
                  OpenStreetMap
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </span>
          </Field>
          <Field label="Reviews" className="sm:col-span-2">
            <a
              href={googleMapsUrl(p)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-fit")}
            >
              <Star /> Reviews on Google Maps<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Field>
          <Field label="NHS ODS code">
            <span className="font-mono text-sm">{p.odsCode}</span>
          </Field>
        </FieldList>
      </CardContent>
    </Card>
  );
}
