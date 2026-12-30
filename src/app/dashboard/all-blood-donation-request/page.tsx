"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import AuthGuard from "@/components/auth/AuthGuard";
import { DonationRequestsTable } from "@/components/dashboard/DonationRequestsTable";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TableSkeleton } from "@/components/shared/PageSkeleton";
import { authClient } from "@/lib/auth-client";
import type { DonationStatus } from "@/lib/status-styles";
import type { DonationRequestDetail } from "@/types/request";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000";

const STATUS_OPTIONS: { label: string; value: "all" | DonationStatus }[] = [
  { label: "All Statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "In Progress", value: "inprogress" },
  { label: "Done", value: "done" },
  { label: "Canceled", value: "canceled" },
];

const LIMIT = 10;

async function getJwtToken(): Promise<string | null> {
  const res = await fetch("/api/auth/token", { cache: "no-store" });
  if (!res.ok) return null;
  const data = await res.json();
  return data?.token ?? null;
}

export default function AllBloodDonationRequestsPage() {
  const { data: session } = authClient.useSession();
  const role = (
    session?.user as { role?: "donor" | "volunteer" | "admin" } | undefined
  )?.role;
  const isStaff = role === "admin" || role === "volunteer";
  const isVolunteer = role === "volunteer";

  const [requests, setRequests] = useState<DonationRequestDetail[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | DonationStatus>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAllRequests = useCallback(async () => {
    if (!isStaff) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = await getJwtToken();
      if (!token) {
        throw new Error("Session expired. Please sign in again.");
      }

      const params = new URLSearchParams({
        page: String(page),
        limit: String(LIMIT),
      });
      if (statusFilter !== "all") {
        params.set("status", statusFilter);
      }

      const res = await fetch(
        `${API_BASE}/api/requests/all?${params.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }
      );

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Failed to load donation requests.");
      }

      const items: DonationRequestDetail[] = Array.isArray(json?.data)
        ? json.data
        : [];
      const meta = json?.meta ?? json?.pagination ?? {};

      setRequests(items);
      setTotal(typeof meta.total === "number" ? meta.total : items.length);
      setTotalPages(
        typeof meta.totalPages === "number"
          ? Math.max(1, meta.totalPages)
          : Math.max(1, Math.ceil((meta.total ?? items.length) / LIMIT))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load donation requests."
      );
    } finally {
      setLoading(false);
    }
  }, [isStaff, page, statusFilter]);

  useEffect(() => {
    fetchAllRequests();
  }, [fetchAllRequests]);

  const handleStatusChange = (value: string | null) => {
    setStatusFilter((value ?? "all") as "all" | DonationStatus);
    setPage(1);
  };

  return (
    <AuthGuard>
      {!isStaff ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <h1 className="font-heading text-xl font-bold text-slate-900">
            Staff Access Required
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Only administrators and volunteers can view all blood donation
            requests.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900">
              All Blood Donation Requests
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {isVolunteer
                ? "Review all donation requests and update request status as donations progress."
                : "View, filter, edit, delete, and update status for every donation request on VitalDrop."}
            </p>
          </div>

          {/* Filter & Summary Bar */}
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-slate-700">Status</span>
              <Select value={statusFilter} onValueChange={handleStatusChange}>
                <SelectTrigger className="w-[180px]">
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
              <span className="font-medium text-slate-900">
                {requests.length}
              </span>{" "}
              of <span className="font-medium text-slate-900">{total}</span>{" "}
              requests
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Loading / Empty / Loaded — states live OUTSIDE the table */}
          {loading ? (
            <TableSkeleton />
          ) : requests.length > 0 ? (
            <DonationRequestsTable
              requests={requests}
              onRefresh={fetchAllRequests}
              statusOnly={isVolunteer}
            />
          ) : !error ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <p className="font-heading text-base font-semibold text-slate-900">
                {statusFilter === "all"
                  ? "No blood donation requests found."
                  : `No ${statusFilter} blood donation requests found.`}
              </p>
              <p className="mt-1.5 text-sm text-slate-500">
                {statusFilter === "all"
                  ? "Requests created by VitalDrop users will appear here."
                  : "Try a different status filter to see more requests."}
              </p>
            </div>
          ) : null}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <p className="text-sm text-slate-600">
                Page{" "}
                <span className="font-semibold text-slate-900">{page}</span> of{" "}
                <span className="font-semibold text-slate-900">
                  {totalPages}
                </span>
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages || loading}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </AuthGuard>
  );
}