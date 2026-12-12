import type { ReactNode } from "react";
import type { Area, Page, Pharmacy } from "@/domain/pharmacy";
import { Pagination } from "./pagination";
import { PharmacyList } from "./pharmacy-list";
import { Breadcrumb } from "./ui/breadcrumb";
import { PageTitle } from "./ui/heading";

export function AreaListingView({ area, listing, explorer }: { area: Area; listing: Page<Pharmacy>; explorer?: ReactNode }) {
  const totalPages = Math.ceil(listing.total / listing.pageSize);
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Areas", href: "/areas" }, { label: area.name }]} />
      <PageTitle className="mt-4">Pharmacies in {area.name}</PageTitle>
      <p className="mt-2 text-muted-foreground">
        {area.pharmacyCount} NHS community pharmacies. Showing {(listing.page - 1) * listing.pageSize + 1}–
        {Math.min(listing.page * listing.pageSize, listing.total)}.
      </p>
      {explorer}
      {explorer && <h2 className="mt-12 text-xl font-bold tracking-tight">All pharmacies in {area.name}, A to Z</h2>}
      <div className="mt-6">
        <PharmacyList columns items={listing.items.map((pharmacy) => ({ pharmacy }))} />
      </div>
      <Pagination
        page={listing.page}
        totalPages={totalPages}
        hrefFor={(n) => (n === 1 ? `/area/${area.slug}` : `/area/${area.slug}/page/${n}`)}
      />
    </>
  );
}
