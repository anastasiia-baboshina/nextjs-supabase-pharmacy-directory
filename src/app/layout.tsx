import type { Metadata } from "next";
import "./globals.css";
import { IntroSplash, SPLASH_SEEN_SCRIPT } from "@/components/intro-splash";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { siteUrl } from "@/config/env";
import { ThemeProvider } from "@/components/theme-provider";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Pharmacy Directory (England) – demo", template: "%s | Pharmacy Directory demo" },
  description:
    "Find NHS community pharmacies in England by postcode or area. A portfolio demo built on NHS open data.",
  openGraph: { type: "website", locale: "en_GB", siteName: "Pharmacy Directory demo" },
};

/**
 * Dev-only Theme lab. `process.env.NODE_ENV` is a build-time constant, so in production the whole branch (and the
 * module behind it) is removed from the bundle. A static import would ship it, hence the guarded require.
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const ThemeLab: React.ComponentType | null = process.env.NODE_ENV === "development" ? require("@/components/dev/theme-lab").ThemeLab : null;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <script dangerouslySetInnerHTML={{ __html: SPLASH_SEEN_SCRIPT }} />
        <IntroSplash />
        <ThemeProvider>
          <a
            href="#content"
            className="sr-only z-50 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Skip to content
          </a>
          <SiteHeader />
          <main id="content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
            {children}
          </main>
          <SiteFooter />
        </ThemeProvider>
        {ThemeLab && <ThemeLab />}
      </body>
    </html>
  );
}
