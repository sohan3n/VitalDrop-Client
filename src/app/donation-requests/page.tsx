"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplet,
  Eye,
  Hospital,
  MapPin,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";

import { PublicShell } from "@/components/shared/PublicShell";
import { CardGridSkeleton } from "@/components/shared/PageSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiFetch } from "@/lib/api";
import { DISTRICTS, getUpazilasByDistrictName } from "@/lib/geocode";
import { BLOOD_GROUPS, URGENCY_STYLES } from "@/lib/status-styles";
import { cn } from "@/lib/utils";
import type { PaginationMeta, PublicDonationRequest } from "@/types/request";

interface PublicListResponse {
  success: boolean;
  data: PublicDonationRequest[];
  meta: PaginationMeta;
}

export default function DonationRequestsPage() {
  const [requests, setRequests] = useState<PublicDonationRequest[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [bloodGroup, setBloodGroup] = useState("all");
  const [district, setDistrict] = useState("all");
  const [upazila, setUpazila] = useState("all");
  const [page, setPage] = useState(1);

  const upazilas =
    district !== "all" ? getUpazilasByDistrictName(district) : [];

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "12");
      if (bloodGroup !== "all") params.set("bloodGroup", bloodGroup);
      if (district !== "all") params.set("district", district);
      if (upazila !== "all") params.set("upazila", upazila);

      const res = await apiFetch<PublicListResponse>(
        `/api/requests/public?${params.toString()}`
      );
      setRequests(res.data);
      setMeta(res.meta);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load pending donation requests."
      );
    } finally {
      setLoading(false);
    }
  }, [bloodGroup, district, upazila, page]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  function handleResetFilters() {
    setBloodGroup("all");
    setDistrict("all");
    setUpazila("all");
    setPage(1);
  }

  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge className="mb-3 border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEF2F2]">
              <Droplet className="mr-1.5 h-3.5 w-3.5 fill-[#B91C1C]" />
              Live Pending Requests
            </Badge>
            <h1 className="font-heading text-3xl font-extrabold text-[#0F172A] sm:text-4xl">
              Blood Donation Requests
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              Showing all active pending requests waiting for a donor. Click{" "}
              <span className="font-semibold text-[#0F172A]">View</span> to see
              hospital details and confirm your donation.
            </p>
          </div>
          <p className="text-sm font-medium text-slate-500">
            {meta.total} pending {meta.total === 1 ? "request" : "requests"}
          </p>
        </div>

        {/* Filter Bar */}
        <Card className="mb-8 border-slate-200 bg-white shadow-sm">
          <CardContent className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <Select
              value={bloodGroup}
              onValueChange={(value) => {
                setBloodGroup(value ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full bg-white">
                <SelectValue placeholder="All Blood Groups" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Blood Groups</SelectItem>
                {BLOOD_GROUPS.map((group) => (
                  <SelectItem key={group} value={group}>
                    {group}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={district}
              onValueChange={(value) => {
                setDistrict(value ?? "all");
                setUpazila("all");
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full bg-white">
                <SelectValue placeholder="All Districts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Districts</SelectItem>
                {DISTRICTS.map((item) => (
                  <SelectItem key={item.id} value={item.name}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={upazila}
              disabled={district === "all"}
              onValueChange={(value) => {
                setUpazila(value ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full bg-white">
                <SelectValue placeholder="All Upazilas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Upazilas</SelectItem>
                {upazilas.map((item) => (
                  <SelectItem key={item.id} value={item.name}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant="outline"
              onClick={handleResetFilters}
              className="w-full border-slate-300 text-[#0F172A]"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset Filters
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {loading ? (
          <CardGridSkeleton />
        ) : requests.length === 0 ? (
          <Card className="border-dashed border-slate-300 bg-white">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
                <Droplet className="h-6 w-6" />
              </div>
              <h2 className="font-heading text-lg font-bold text-[#0F172A]">
                No pending requests found
              </h2>
              <p className="mt-1 max-w-md text-sm text-slate-600">
                Try clearing your filters or check back shortly for new blood
                donation requests.
              </p>
              {(bloodGroup !== "all" || district !== "all") && (
                <Button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 bg-[#B91C1C] text-white hover:bg-[#991B1B]"
                >
                  Clear Filters
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {requests.map((item) => (
                <Card
                  key={item.id}
                  className="flex h-full flex-col border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <Badge className="border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 font-heading text-sm font-extrabold text-[#B91C1C] hover:bg-[#FEF2F2]">
                        {item.bloodGroup}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={cn(
                          "capitalize",
                          URGENCY_STYLES[item.urgency] ?? URGENCY_STYLES.standard
                        )}
                      >
                        {item.urgency}
                      </Badge>
                    </div>
                    <CardTitle className="mt-3 line-clamp-1 font-heading text-lg font-bold text-[#0F172A]">
                      {item.recipientName}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="flex flex-1 flex-col space-y-2.5 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0 text-[#B91C1C]" />
                      <span className="truncate">
                        {item.recipientUpazila}, {item.recipientDistrict}
                      </span>
                    </div>
                    {item.hospitalName && (
                      <div className="flex items-center gap-2">
                        <Hospital className="h-4 w-4 shrink-0 text-slate-400" />
                        <span className="truncate">{item.hospitalName}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                      <span className="tabular-nums">{item.donationDate}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 shrink-0 text-slate-400" />
                      <span className="tabular-nums">{item.donationTime}</span>
                    </div>

                    <div className="mt-auto pt-4">
                      <Link
                        href={`/donation-requests/${item.id}`}
                        className={cn(
                          buttonVariants({ variant: "default" }),
                          "w-full bg-[#B91C1C] text-white hover:bg-[#991B1B]"
                        )}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {meta.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="border-slate-300"
                >
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  Previous
                </Button>
                <span className="text-sm font-medium text-slate-600 tabular-nums">
                  Page {meta.page} of {meta.totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                  className="border-slate-300"
                >
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </section>
    </PublicShell>
  );
}