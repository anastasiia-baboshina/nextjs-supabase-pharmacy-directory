import Link from "next/link";
import { SiteNav } from "./site-nav";
import { ThemeToggle } from "./theme-toggle";
import { PharmacyCross } from "./ui/pharmacy-cross";

export function SiteHeader({ pathname }: { pathname?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background shadow-sm">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4">
        <Link href="/" className="flex items-center gap-2 rounded-lg text-lg font-extrabold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <PharmacyCross lit className="size-7" />
          <span className="max-[480px]:sr-only">Pharmacy Directory</span>
        </Link>
        <div className="flex items-center gap-1">
          <SiteNav pathname={pathname} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
