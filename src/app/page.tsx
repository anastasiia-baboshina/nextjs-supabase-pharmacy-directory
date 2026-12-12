import { AreaLinks } from "@/components/area-links";
import { Hero } from "@/components/hero";
import { SearchForm } from "@/components/search-form";
import { SectionTitle } from "@/components/ui/heading";
import { hasPublicSupabaseEnv } from "@/config/env";
import { getPharmacyRepository } from "@/data/gateway";

export const revalidate = 86_400;

export default async function HomePage() {
  const areas = hasPublicSupabaseEnv() ? await getPharmacyRepository().listAreas({ limit: 24 }) : [];
  return (
    <>
      <Hero title="Find a pharmacy near you" subtitle="NHS community pharmacies across England, nearest first. Enter your postcode.">
        <SearchForm showFilters={false} />
      </Hero>
      {areas.length > 0 && (
        <section className="mt-12">
          <SectionTitle>Browse by area</SectionTitle>
          <div className="mt-4">
            <AreaLinks areas={areas} />
          </div>
        </section>
      )}
    </>
  );
}
