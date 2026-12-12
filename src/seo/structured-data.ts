import type { Pharmacy } from "@/domain/pharmacy";
import { formatAddress } from "@/domain/format";
import { parseWeeklyHours } from "@/domain/opening-hours";

/** schema.org `Pharmacy` (a LocalBusiness subtype) for a single branch. Pure function, easy to test. */
export function pharmacyJsonLd(p: Pharmacy, baseUrl: string) {
  const weekly = p.openingHours ? parseWeeklyHours(p.openingHours) : null;
  return {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    "@id": `${baseUrl}/pharmacy/${p.slug}#pharmacy`,
    url: `${baseUrl}/pharmacy/${p.slug}`,
    name: p.name,
    identifier: { "@type": "PropertyValue", propertyID: "NHS ODS code", value: p.odsCode },
    ...(p.phone ? { telephone: p.phone } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: [p.addressLine1, p.addressLine2].filter(Boolean).join(", "),
      addressLocality: p.town,
      ...(p.county ? { addressRegion: p.county } : {}),
      postalCode: p.postcode,
      addressCountry: "GB",
    },
    ...(p.latitude !== null && p.longitude !== null
      ? { geo: { "@type": "GeoCoordinates", latitude: p.latitude, longitude: p.longitude } }
      : {}),
    ...(weekly
      ? {
          openingHoursSpecification: weekly.days.flatMap((d) =>
            d.ranges.map((r) => ({
              "@type": "OpeningHoursSpecification",
              dayOfWeek: d.day,
              opens: r.opens,
              closes: r.closes,
            })),
          ),
        }
      : {}),
    description: `${p.name}, ${formatAddress(p)}`,
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[], baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${baseUrl}${it.path}`,
    })),
  };
}

/** Safe to embed in a <script> tag: stops "</script>" or "<!--" in data from closing the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
