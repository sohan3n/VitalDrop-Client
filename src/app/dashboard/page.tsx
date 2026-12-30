"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, PlusCircle } from "lucide-react";
import { toast } from "sonner";

import { AdminStatsSection } from "@/components/dashboard/AdminStatsSection";
import { DonationRequestsTable } from "@/components/dashboard/DonationRequestsTable";
import { TableSkeleton } from "@/components/shared/PageSkeleton";
import { buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { DonationRequestDetail } from "@/types/request";

interface MyRequestsResponse {
  success: boolean;
  data: DonationRequestDetail[];
}

export default function DashboardHomePage() {
  const { data: session, isPending } = useSession();
  const user = session?.user as { name?: string; role?: string } | undefined;
  const role = user?.role ?? "donor";

  const [recentRequests, setRecentRequests] = useState<DonationRequestDetail[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRecent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<MyRequestsResponse>(
        "/api/requests/my?page=1&limit=3",
        { auth: true }
      );
      setRecentRequests(res.data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load your recent requests.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Wait for the session to hydrate first: while `isPending` the role still
  // reads as "donor", so admins/volunteers would otherwise fire a wasted
  // `/api/requests/my` call before their real role is known.
  useEffect(() => {
    if (isPending || role !== "donor") return;
    loadRecent();
  }, [isPending, role, loadRecent]);

  return (
    <div className="space-y-6">
      {/* Welcome Banner (all roles) */}
      <div className="rounded-2xl border border-red-100 bg-[#FEF2F2] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
              {role === "admin"
                ? "Admin Dashboard"
                : role === "volunteer"
                ? "Volunteer Dashboard"
                : "Donor Dashboard"}
            </p>
            <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-[#0F172A]">
              Welcome back, {user?.name || "VitalDrop Member"}!
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {role === "donor"
                ? "Manage your recent blood donation requests and keep your donor profile updated."
                : "Monitor platform donors, funding, and blood donation request trends at a glance."}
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
      </div>

      {/* Admin & Volunteer: live KPI cards + request chart */}
      {!isPending && (role === "admin" || role === "volunteer") && (
        <AdminStatsSection />
      )}

      {/* Donor: at most 3 recent own requests — section hidden when empty */}
      {!isPending && role === "donor" && (
        <>
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <TableSkeleton />
          ) : recentRequests.length > 0 ? (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-semibold text-[#0F172A]">
                  Recent Donation Requests
                </h2>
              </div>

              <DonationRequestsTable
                requests={recentRequests}
                onRefresh={loadRecent}
              />

              <div className="flex justify-end">
                <Link
                  href="/dashboard/my-donation-requests"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "border-[#B91C1C]/30 text-[#B91C1C] hover:bg-red-50 hover:text-[#991B1B]"
                  )}
                >
                  View my all request
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
