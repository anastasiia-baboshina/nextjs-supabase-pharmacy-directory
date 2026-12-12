import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { siteUrl } from "@/config/env";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Pharmacy Directory (England) – demo", template: "%s | Pharmacy Directory demo" },
  description:
    "Find NHS community pharmacies in England by postcode or area. A portfolio demo built on NHS open data.",
  openGraph: { type: "website", locale: "en_GB", siteName: "Pharmacy Directory demo" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-lg font-bold text-brand-700">
              Pharmacy Directory
            </Link>
            <nav className="flex gap-4 text-sm">
              <Link href="/areas" className="hover:underline">
                Browse by area
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-4xl space-y-1 px-4 py-6 text-xs text-slate-500">
            <p>
              <strong>Demo project.</strong> Not an official NHS service and not medical advice. Check opening
              times with the pharmacy.
            </p>
            <p>
              Contains public sector information from the NHS Organisation Data Service, licensed under the{" "}
              <a
                className="underline"
                href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/"
              >
                Open Government Licence v3.0
              </a>
              . Opening hours © <a className="underline" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> (ODbL), available for about one in five pharmacies. Postcode lookups by postcodes.io.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
