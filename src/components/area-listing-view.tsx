import type { Area, Page, Pharmacy } from "@/domain/pharmacy";
import { Pagination } from "./pagination";
import { PharmacyList } from "./pharmacy-list";
import { PageTitle } from "./ui/heading";

export function AreaListingView({ area, listing }: { area: Area; listing: Page<Pharmacy> }) {
  const totalPages = Math.ceil(listing.total / listing.pageSize);
  return (
    <>
      <PageTitle>Pharmacies in {area.name}</PageTitle>
      <p className="mt-2 text-muted">
        {area.pharmacyCount} NHS community pharmacies listed in {area.name}.
      </p>
      <div className="mt-6">
        <PharmacyList items={listing.items.map((pharmacy) => ({ pharmacy }))} />
      </div>
      <Pagination
        page={listing.page}
        totalPages={totalPages}
        hrefFor={(n) => (n === 1 ? `/area/${area.slug}` : `/area/${area.slug}/page/${n}`)}
      />
    </>
  );
}
