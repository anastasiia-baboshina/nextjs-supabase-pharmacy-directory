import { Skeleton } from "./ui/skeleton";

/** Shown while a search streams in (search/loading.tsx). */
export function PharmacyListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading pharmacies" className="space-y-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex gap-4 rounded-xl border bg-card p-4">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2.5">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-8 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
