import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AreaLinks } from "./area-links";
import { sampleAreas, samplePharmacy, sampleWeeklyHours } from "./fixtures";
import { Hero } from "./hero";
import { HoursTable } from "./hours-table";
import { PharmacyDetails } from "./pharmacy-details";
import { PharmacyList } from "./pharmacy-list";
import { SearchForm } from "./search-form";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { Alert } from "./ui/alert";
import { Breadcrumbs } from "./ui/breadcrumbs";
import { PageTitle, SectionTitle } from "./ui/heading";

/** Whole screens assembled from the components above, with no data fetching. */
function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-page text-fg">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>
      <SiteFooter />
    </div>
  );
}

const meta = { title: "Screens/Pages", component: Screen, parameters: { layout: "fullscreen" } } satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {
  args: {
    children: (
      <>
        <Hero title="Find a pharmacy near you" subtitle="Search NHS community pharmacies in England by postcode, sorted by distance.">
          <SearchForm />
        </Hero>
        <section className="mt-10">
          <SectionTitle>Popular areas</SectionTitle>
          <div className="mt-4"><AreaLinks areas={sampleAreas} /></div>
        </section>
      </>
    ),
  },
};

export const SearchResults: Story = {
  args: {
    children: (
      <>
        <div className="mb-4"><PageTitle>Pharmacies near you</PageTitle></div>
        <SearchForm defaultValue="M1 1AE" onlyWithHours />
        <div className="mt-6">
          <p className="mb-3 text-muted">2 nearest pharmacies with opening hours to M1 1AE</p>
          <PharmacyList items={[{ pharmacy: samplePharmacy, distanceMetres: 450, openNow: true }, { pharmacy: { ...samplePharmacy, id: "9", name: "Superdrug Pharmacy" }, distanceMetres: 700, openNow: false }]} />
        </div>
      </>
    ),
  },
};

export const SearchInvalidPostcode: Story = {
  args: {
    children: (
      <>
        <div className="mb-4"><PageTitle>Pharmacies near you</PageTitle></div>
        <SearchForm defaultValue="hello" />
        <div className="mt-6"><Alert>That doesn&apos;t look like a UK postcode. Try something like “M1 1AE”.</Alert></div>
      </>
    ),
  },
};

export const PharmacyDetail: Story = {
  args: {
    children: (
      <>
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Manchester", href: "/area/manchester" }]} />
        <PageTitle>Boots</PageTitle>
        <div className="mt-6"><PharmacyDetails pharmacy={samplePharmacy} /></div>
        <section className="mt-8">
          <SectionTitle>Opening hours</SectionTitle>
          <div className="mt-3"><HoursTable weekly={sampleWeeklyHours} /></div>
        </section>
      </>
    ),
  },
};
