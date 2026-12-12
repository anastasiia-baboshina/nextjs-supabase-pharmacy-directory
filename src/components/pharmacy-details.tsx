import { formatAddress } from "@/domain/format";
import { googleMapsDirectionsUrl, googleMapsUrl } from "@/domain/maps";
import type { Pharmacy } from "@/domain/pharmacy";
import { ExternalLink } from "./ui/external-link";
import { Field, FieldList } from "./ui/field-list";

export function PharmacyDetails({ pharmacy: p }: { pharmacy: Pharmacy }) {
  return (
    <FieldList>
      <Field label="Address">{formatAddress(p)}</Field>
      <Field label="Phone">
        {p.phone ? (
          <a href={`tel:${p.phone.replace(/\s+/g, "")}`} className="text-brand-text hover:underline">
            {p.phone}
          </a>
        ) : (
          "Not listed"
        )}
      </Field>
      <Field label="NHS ODS code">
        <span className="font-mono">{p.odsCode}</span>
      </Field>
      <Field label="Google Maps">
        <span className="flex flex-wrap gap-x-4">
          <ExternalLink href={googleMapsUrl(p)}>View on Google Maps</ExternalLink>
          <ExternalLink href={googleMapsDirectionsUrl(p)}>Directions</ExternalLink>
        </span>
      </Field>
      {p.latitude !== null && p.longitude !== null && (
        <Field label="Map">
          <ExternalLink
            href={`https://www.openstreetmap.org/?mlat=${p.latitude}&mlon=${p.longitude}#map=17/${p.latitude}/${p.longitude}`}
          >
            View on OpenStreetMap
          </ExternalLink>
        </Field>
      )}
    </FieldList>
  );
}
