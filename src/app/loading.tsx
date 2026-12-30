import { CardGridSkeleton } from "@/components/shared/PageSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      aria-label="Loading VitalDrop"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <Skeleton className="h-9 w-64 max-w-full" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />
      <div className="mt-8">
        <CardGridSkeleton count={3} />
      </div>
    </section>
  );
}
