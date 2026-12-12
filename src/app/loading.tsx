import { Skeleton } from "@/components/ui/skeleton";

/** Fallback while any page without its own loading.tsx is rendering on the server. */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading">
      <Skeleton className="h-12 w-3/4 max-w-xl" />
      <Skeleton className="mt-4 h-6 w-1/2 max-w-md" />
      <Skeleton className="mt-8 h-14 w-full max-w-xl" />
      <Skeleton className="mt-12 h-24 w-full rounded-2xl" />
    </div>
  );
}
