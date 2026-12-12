import Link from "next/link";
import { SearchForm } from "@/components/search-form";
import { getPharmacyRepository } from "@/data/gateway";
import { hasPublicSupabaseEnv } from "@/config/env";

export const revalidate = 86_400;

export default async function HomePage() {
  const areas = hasPublicSupabaseEnv() ? await getPharmacyRepository().listAreas({ limit: 24 }) : [];
  return (
    <>
      <section className="rounded-xl bg-brand-900 px-6 py-10 text-white">
        <h1 className="text-3xl font-bold sm:text-4xl">Find a pharmacy near you</h1>
        <p className="mt-2 max-w-xl text-brand-100">
          Search NHS community pharmacies in England by postcode, sorted by distance.
        </p>
        <div className="mt-6 max-w-xl text-slate-900">
          <SearchForm />
        </div>
      </section>

      {areas.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">Popular areas</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {areas.map((a) => (
              <li key={a.slug}>
                <Link
                  href={`/area/${a.slug}`}
                  className="block rounded-md border border-slate-200 bg-white px-3 py-2 text-sm hover:border-brand-600"
                >
                  {a.name} <span className="text-slate-500">({a.pharmacyCount})</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
