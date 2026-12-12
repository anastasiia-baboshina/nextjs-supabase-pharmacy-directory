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
      <Hero title="Find a pharmacy near you" subtitle="Search NHS community pharmacies in England by postcode, sorted by distance.">
        <SearchForm />
      </Hero>
      {areas.length > 0 && (
        <section className="mt-10">
          <SectionTitle>Popular areas</SectionTitle>
          <div className="mt-4">
            <AreaLinks areas={areas} />
          </div>
        </section>
      )}
    </>
  );
}
