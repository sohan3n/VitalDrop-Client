"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, PlusCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { DonationRequestsTable } from "@/components/dashboard/DonationRequestsTable";
import { TableSkeleton } from "@/components/shared/PageSkeleton";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiFetch } from "@/lib/api";
import type { DonationStatus } from "@/lib/status-styles";
import { cn } from "@/lib/utils";
import type { DonationRequestDetail, PaginationMeta } from "@/types/request";

/** Shape of `GET /api/requests/my` (see vitaldrop-server request.route.ts). */
interface MyRequestsResponse {
  success: boolean;
  data: DonationRequestDetail[];
  meta: PaginationMeta;
}

type StatusFilter = "all" | DonationStatus;

const STATUS_OPTIONS: { label: string; value: StatusFilter }[] = [
  { label: "All Statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "In Progress", value: "inprogress" },
  { label: "Done", value: "done" },
  { label: "Canceled", value: "canceled" },
];

const LIMIT = 10;

export default function MyDonationRequestsPage() {
  const [requests, setRequests] = useState<DonationRequestDetail[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: LIMIT,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Monotonic sequence: only the latest fetch may write state, so rapid
  // filter/page clicks can never be overwritten by a stale response.
  const requestSeq = useRef(0);

  const fetchMyRequests = useCallback(async () => {
    const seq = ++requestSeq.current;
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(LIMIT),
      });
      if (statusFilter !== "all") {
        params.set("status", statusFilter);
      }

      const res = await apiFetch<MyRequestsResponse>(
        `/api/requests/my?${params.toString()}`,
        { auth: true }
      );
      if (seq !== requestSeq.current) return; // stale — a newer fetch owns state now

      const items = res.data;
      const totalPages = Math.max(1, res.meta.totalPages);

      // Deleted the last item(s) of a page beyond the last page → clamp down
      // so the user is never stranded on a blank page.
      if (items.length === 0 && page > totalPages) {
        setPage(totalPages);
        return;
      }

      setRequests(items);
      setMeta(res.meta);
    } catch (err) {
      if (seq !== requestSeq.current) return;
      const message =
        err instanceof Error
          ? err.message
          : "Could not load your donation requests.";
      setError(message);
      toast.error(message);
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchMyRequests();
  }, [fetchMyRequests]);

  const handleStatusChange = (value: StatusFilter | null) => {
    setStatusFilter(value ?? "all");
    setPage(1); // changing the filter always restarts at page 1
  };

  const showEmpty = !loading && !error && requests.length === 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
            My Donation Requests
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track, filter, and manage the blood donation requests you have
            created.
          </p>
        </div>

        <Link
          href="/dashboard/create-donation-request"
          className={cn(
            buttonVariants({ variant: "default" }),
            "w-fit shrink-0 bg-[#B91C1C] text-white hover:bg-[#991B1B]"
          )}
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Create Request
        </Link>
      </div>

      {/* Filter & Summary Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-[#0F172A]">Status</span>
          <Select value={statusFilter} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-[180px] bg-white">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <p className="text-sm text-slate-500">
          Showing{" "}
          <span className="font-medium text-[#0F172A]">{requests.length}</span>{" "}
          of <span className="font-medium text-[#0F172A]">{meta.total}</span>{" "}
          requests
        </p>
      </div>

      {/* Error banner with Retry */}
      {error && (
        <div className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <p>{error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={fetchMyRequests}
            className="w-fit border-red-200 bg-white text-[#B91C1C] hover:bg-red-100"
          >
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      )}

      {/* Loading / Empty / Loaded */}
      {loading ? (
        <TableSkeleton />
      ) : requests.length > 0 ? (
        <DonationRequestsTable requests={requests} onRefresh={fetchMyRequests} />
      ) : showEmpty ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="font-heading text-base font-semibold text-[#0F172A]">
            {statusFilter === "all"
              ? "You haven't created any donation requests yet."
              : `No ${statusFilter} donation requests found.`}
          </p>
          <p className="mt-1.5 text-sm text-slate-500">
            {statusFilter === "all"
              ? "Create your first request and connect with donors quickly."
              : "Try a different status filter to see more requests."}
          </p>
          {statusFilter === "all" && (
            <Link
              href="/dashboard/create-donation-request"
              className={cn(
                buttonVariants({ variant: "default" }),
                "mt-5 bg-[#B91C1C] text-white hover:bg-[#991B1B]"
              )}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Request
            </Link>
          )}
        </div>
      ) : null}

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <p className="text-sm text-slate-600">
            Page{" "}
            <span className="font-semibold text-[#0F172A]">{page}</span> of{" "}
            <span className="font-semibold text-[#0F172A]">
              {meta.totalPages}
            </span>
          </p>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= meta.totalPages || loading}
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
            >
              Next
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
