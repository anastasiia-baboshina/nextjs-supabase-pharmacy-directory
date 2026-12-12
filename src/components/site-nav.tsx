"use client";

import { LayoutGrid, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/", label: "Search", icon: Search, match: (p: string) => p === "/" || p.startsWith("/search") },
  { href: "/areas", label: "Areas", icon: LayoutGrid, match: (p: string) => p.startsWith("/area") },
];

/** Main navigation. The current section is highlighted and marked with aria-current. */
export function SiteNav({ pathname: fixed }: { pathname?: string }) {
  const live = usePathname();
  const path = fixed ?? live ?? "/";
  return (
    <nav aria-label="Main" className="flex items-center gap-1 rounded-xl border bg-muted p-1">
      {ITEMS.map(({ href, label, icon: Icon, match }) => {
        const active = match(path);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-8 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              active ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
            )}
          >
            <Icon aria-hidden="true" className="size-4" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
