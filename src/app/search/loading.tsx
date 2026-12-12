import { PharmacyListSkeleton } from "@/components/pharmacy-list-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <>
      <Skeleton className="h-10 w-72" />
      <Skeleton className="mt-6 h-12 w-full" />
      <div className="mt-8">
        <PharmacyListSkeleton />
      </div>
    </>
  );
}
