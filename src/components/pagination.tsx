import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonVariants } from "./ui/button";

const btn = cn(buttonVariants({ variant: "outline" }));

export function Pagination({ page, totalPages, hrefFor }: { page: number; totalPages: number; hrefFor: (page: number) => string }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-between gap-3">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" className={btn}>
          <ChevronLeft /> Previous
        </Link>
      ) : (
        <span className={cn(btn, "pointer-events-none opacity-40")} aria-disabled="true">
          <ChevronLeft /> Previous
        </span>
      )}
      <span className="text-sm text-muted-foreground tabular-nums">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} rel="next" className={btn}>
          Next <ChevronRight />
        </Link>
      ) : (
        <span className={cn(btn, "pointer-events-none opacity-40")} aria-disabled="true">
          Next <ChevronRight />
        </span>
      )}
    </nav>
  );
}
