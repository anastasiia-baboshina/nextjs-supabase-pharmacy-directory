import type { Metadata } from "next";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { siteUrl } from "@/config/env";
import { THEME_INIT_SCRIPT } from "@/design/theme-script";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Pharmacy Directory (England) – demo", template: "%s | Pharmacy Directory demo" },
  description:
    "Find NHS community pharmacies in England by postcode or area. A portfolio demo built on NHS open data.",
  openGraph: { type: "website", locale: "en_GB", siteName: "Pharmacy Directory demo" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-page text-fg antialiased">
        <SiteHeader />
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
