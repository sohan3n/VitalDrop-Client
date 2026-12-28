import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";

interface CardGridSkeletonProps {
  count?: number;
  /** `sm:grid-cols-2 lg:grid-cols-3` by default; pass `lg:grid-cols-4` for 4-up layouts. */
  columnsClassName?: string;
  className?: string;
}

/**
 * Equal-height placeholder cards for Steps 4–6 (donation requests,
 * search results, funding campaigns).
 */
export function CardGridSkeleton({
  count = 6,
  columnsClassName = "sm:grid-cols-2 lg:grid-cols-3",
  className,
}: CardGridSkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "grid grid-cols-1 gap-5",
        columnsClassName,
        className
      )}
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col rounded-2xl border border-[#E2E8F0] bg-white p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="mt-4 h-7 w-2/3" />
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-5/6" />
          <div className="mt-auto flex gap-2 pt-5">
            <Skeleton className="h-9 flex-1" />
            <Skeleton className="h-9 w-9" />
          </div>
        </div>
      ))}
    </div>
  );
}

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  /** First column label width (e.g. "Donor", "Campaign"). */
  className?: string;
}

/** Placeholder table for dashboard lists (donations, users, messages). */
export function TableSkeleton({
  rows = 6,
  columns = 4,
  className,
}: TableSkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white",
        className
      )}
    >
      <div className="flex items-center gap-4 border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4">
        <Skeleton className="h-4 w-28" />
        <div className="ml-auto hidden gap-4 sm:flex">
          {Array.from({ length: Math.max(columns - 1, 1) }).map((_, index) => (
            <Skeleton key={index} className="h-4 w-20" />
          ))}
        </div>
      </div>

      <div className="divide-y divide-[#E2E8F0]">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="flex items-center gap-4 px-5 py-4"
          >
            <Skeleton className="size-9 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
            <Skeleton className="h-8 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

interface ProfileSkeletonProps {
  className?: string;
}

/** Placeholder donor/profile card (avatar, identity lines, meta grid). */
export function ProfileSkeleton({ className }: ProfileSkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "rounded-2xl border border-[#E2E8F0] bg-white p-6",
        className
      )}
    >
      <div className="flex items-start gap-4">
        <Skeleton className="size-16 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2.5">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-56" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
          >
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-2.5 h-5 w-28" />
          </div>
        ))}
      </div>

      <div className="mt-6 flex gap-3 border-t border-[#E2E8F0] pt-5">
        <Skeleton className="h-10 w-36" />
        <Skeleton className="h-10 w-28" />
      </div>
    </div>
  );
}
