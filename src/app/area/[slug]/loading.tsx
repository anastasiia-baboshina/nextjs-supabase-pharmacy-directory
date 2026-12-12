import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading area">
      <Skeleton className="h-4 w-56" />
      <Skeleton className="mt-5 h-10 w-80" />
      <Skeleton className="mt-3 h-5 w-64" />
      <div className="mt-6 overflow-hidden rounded-2xl border">
        <Skeleton className="h-14 w-full rounded-none" />
        <div className="grid lg:grid-cols-[22rem_1fr]">
          <div className="space-y-px">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-none" />
            ))}
          </div>
          <Skeleton className="h-[50vh] w-full rounded-none lg:h-full" />
        </div>
      </div>
    </div>
  );
}
