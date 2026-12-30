"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, PlusCircle } from "lucide-react";
import { toast } from "sonner";

import { DonationRequestsTable } from "@/components/dashboard/DonationRequestsTable";
import { TableSkeleton } from "@/components/shared/PageSkeleton";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { DonationRequestDetail } from "@/types/request";

interface MyRequestsResponse {
  success: boolean;
  data: DonationRequestDetail[];
}

export default function DashboardHomePage() {
  const { data: session } = useSession();
  const user = session?.user as { name?: string; role?: string } | undefined;
  const role = user?.role ?? "donor";

  const [recentRequests, setRecentRequests] = useState<DonationRequestDetail[]>([]);
  const [loading, setLoading] = useState(role === "donor");

  const loadRecent = useCallback(async () => {
    if (role !== "donor") return;
    setLoading(true);
    try {
      const res = await apiFetch<MyRequestsResponse>(
        "/api/requests/my?limit=3&page=1",
        { auth: true }
      );
      setRecentRequests(res.data);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load your recent requests."
      );
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    loadRecent();
  }, [loadRecent]);

  return (
    <div className="space-y-8">
      {/* Welcome Header (All Roles) */}
      <Card className="border-slate-200 bg-white shadow-sm">
        <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
              {role} Dashboard
            </p>
            <h1 className="mt-1 font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
              Welcome back, {user?.name ?? "Donor"}!
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage blood donation requests and keep your profile up to date.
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
        </CardContent>
      </Card>

      {/* Donor View: Max 3 recent own requests (hidden if none!) */}
      {role === "donor" && (
        <>
          {loading ? (
            <TableSkeleton />
          ) : recentRequests.length > 0 ? (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-xl font-bold text-[#0F172A]">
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
                    "border-slate-300 text-[#0F172A] hover:bg-slate-50"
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

      {/* Admin/Volunteer Overview Stats will be added in Phase 5.3 */}
      {(role === "admin" || role === "volunteer") && (
        <Card className="border-dashed border-slate-300 bg-white">
          <CardContent className="p-8 text-center text-sm text-slate-600">
            Admin & Volunteer KPI cards and charts are up next in Phase 5.3.
          </CardContent>
        </Card>
      )}
    </div>
  );
}