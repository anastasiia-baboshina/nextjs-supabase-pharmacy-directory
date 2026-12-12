import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";
import { PharmacyCross } from "./ui/pharmacy-cross";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 rounded-lg font-extrabold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <PharmacyCross lit className="size-6" />
          Pharmacy Directory
        </Link>
        <nav className="flex items-center gap-1 text-sm font-medium">
          <Link href="/areas" className="rounded-lg px-3 py-2 text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
            Browse by area
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
