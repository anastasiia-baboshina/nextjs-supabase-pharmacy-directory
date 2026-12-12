import type { Metadata } from "next";
import { AreaPage as AreaPageContent, loadArea } from "../../../area-page";

export const revalidate = 86_400;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string; page: string }> };

// Nothing pre-rendered: pages are generated on first request, then cached (ISR).
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page } = await params;
  const data = await loadArea(slug, Number(page));
  if (!data) return { title: "Area not found" };
  return {
    title: `Pharmacies in ${data.area.name} – page ${page}`,
    alternates: { canonical: `/area/${slug}/page/${page}` },
  };
}

export default async function AreaPageN({ params }: Props) {
  const { slug, page } = await params;
  return <AreaPageContent slug={slug} page={Number(page)} />;
}
