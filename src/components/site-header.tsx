import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-bold text-brand-text">
          Pharmacy Directory
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/areas" className="hover:underline">
            Browse by area
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
