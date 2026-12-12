import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Search } from "lucide-react";
import { AreaLinks } from "./area-links";
import { sampleAreas, samplePharmacy, sampleWeeklyHours } from "./fixtures";
import { HoursTable } from "./hours-table";
import { PharmacyActions, PharmacyDetails } from "./pharmacy-details";
import { PharmacyList } from "./pharmacy-list";
import { SearchForm } from "./search-form";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { ThemeProvider } from "./theme-provider";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Breadcrumb } from "./ui/breadcrumb";
import { PageTitle, SectionTitle } from "./ui/heading";

/** Whole screens built from the components, with no data fetching. */
function Screen({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <SiteHeader />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
        <SiteFooter />
      </div>
    </ThemeProvider>
  );
}

const meta = { title: "Screens/Pages", component: Screen } satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

const results = [
  { pharmacy: samplePharmacy, distanceMetres: 450, openNow: true },
  { pharmacy: { ...samplePharmacy, id: "9", name: "Superdrug Pharmacy" }, distanceMetres: 700, openNow: false },
];

export const Home: Story = {
  args: {
    children: (
      <>
        <h1 className="max-w-2xl text-5xl leading-[1.03] font-extrabold tracking-tight text-balance">Find the nearest NHS pharmacy, and see if it&apos;s open</h1>
        <div className="mt-7 max-w-xl"><SearchForm showFilters={false} large /></div>
        <section className="mt-12">
          <SectionTitle>Browse by area</SectionTitle>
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
        <PageTitle className="mb-4">Pharmacies near you</PageTitle>
        <SearchForm defaultValue="M1 1AE" openNow />
        <div className="mt-6">
          <p className="mb-3 text-sm text-muted-foreground">2 nearest pharmacies open now to <span className="font-semibold text-foreground">M1 1AE</span></p>
          <PharmacyList items={results} />
        </div>
      </>
    ),
  },
};

export const SearchNoResults: Story = {
  args: {
    children: (
      <>
        <PageTitle className="mb-4">Pharmacies near you</PageTitle>
        <SearchForm defaultValue="M1 1AE" openNow radiusMiles={1} />
        <div className="mt-6">
          <Alert>
            <Search />
            <div>
              <AlertTitle>No pharmacies open now within 1 mile of M1 1AE</AlertTitle>
              <AlertDescription>Turn off the filters or widen the distance to see more.</AlertDescription>
            </div>
          </Alert>
        </div>
      </>
    ),
  },
};

export const PharmacyDetail: Story = {
  args: {
    children: (
      <>
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Manchester", href: "/area/manchester" }, { label: "Boots" }]} />
        <PageTitle className="mt-4">Boots</PageTitle>
        <p className="mt-2 text-lg text-muted-foreground">Unit 5, Piccadilly Station, Manchester, M1 2BN</p>
        <div className="mt-5"><PharmacyActions pharmacy={samplePharmacy} /></div>
        <div className="mt-10 grid gap-10 md:grid-cols-2">
          <section><SectionTitle className="mb-3">Opening hours</SectionTitle><HoursTable weekly={sampleWeeklyHours} today="Wednesday" /></section>
          <section><SectionTitle className="mb-3">Details</SectionTitle><PharmacyDetails pharmacy={samplePharmacy} /></section>
        </div>
      </>
    ),
  },
};
