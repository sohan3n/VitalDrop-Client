"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Droplet,
  HeartHandshake,
  Hospital,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { PublicShell } from "@/components/shared/PublicShell";
import AuthGuard from "@/components/auth/AuthGuard";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { DONATION_STATUS_STYLES, URGENCY_STYLES } from "@/lib/status-styles";
import { cn } from "@/lib/utils";
import type { DonationRequestDetail } from "@/types/request";

interface DetailResponse {
  success: boolean;
  data: DonationRequestDetail;
}

function RequestDetailsContent() {
  const params = useParams<{ id: string }>();
  const requestId = params?.id ?? "";
  const { data: session } = useSession();

  const [detail, setDetail] = useState<DonationRequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!requestId) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await apiFetch<DetailResponse>(
        `/api/requests/${requestId}`,
        { auth: true }
      );
      setDetail(res.data);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Could not load this donation request."
      );
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const user = session?.user as
    | { name?: string; email?: string; status?: string; role?: string }
    | undefined;
  const isOwner =
    Boolean(detail && user?.email) &&
    detail!.requesterEmail.toLowerCase() === user!.email!.toLowerCase();
  // Phone privacy (defense-in-depth; server also blanks it): owner, staff, or accepted donor only.
  const isStaff = user?.role === "admin" || user?.role === "volunteer";
  const isAcceptedDonor =
    Boolean(detail && user?.email && detail.donorEmail) &&
    detail!.donorEmail!.toLowerCase() === user!.email!.toLowerCase();
  const canSeePhone = isOwner || isStaff || isAcceptedDonor;
  const isBlocked = user?.status === "blocked";
  const canDonate = detail?.status === "pending" && !isOwner && !isBlocked;

  async function handleConfirmDonate(e: React.FormEvent) {
    e.preventDefault();
    if (!detail) return;
    setConfirming(true);
    try {
      const res = await apiFetch<DetailResponse>(
        `/api/requests/${detail.id}/donate`,
        { method: "PATCH", auth: true }
      );
      setDetail(res.data);
      setDialogOpen(false);
      toast.success("Donation confirmed! Status is now in progress.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not confirm donation."
      );
    } finally {
      setConfirming(false);
    }
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/donation-requests"
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "mb-6 text-slate-600 hover:text-[#0F172A]"
        )}
      >
        <ArrowLeft className="mr-1.5 h-4 w-4" />
        Back to Donation Requests
      </Link>

      {loading ? (
        <Card className="border-slate-200 bg-white">
          <CardHeader className="space-y-3">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-8 w-2/3" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      ) : errorMsg || !detail ? (
        <Card className="border-slate-200 bg-white">
          <CardContent className="py-12 text-center">
            <h1 className="font-heading text-xl font-bold text-[#0F172A]">
              Request Not Available
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {errorMsg || "This donation request could not be found."}
            </p>
            <Link
              href="/donation-requests"
              className={cn(
                buttonVariants({ variant: "default" }),
                "mt-5 bg-[#B91C1C] text-white hover:bg-[#991B1B]"
              )}
            >
              Browse Pending Requests
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-slate-200 bg-white shadow-sm">
          <CardHeader className="border-b border-slate-100 pb-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="border border-[#FECACA] bg-[#FEF2F2] px-3 py-1 font-heading text-base font-extrabold text-[#B91C1C] hover:bg-[#FEF2F2]">
                  <Droplet className="mr-1.5 h-4 w-4 fill-[#B91C1C]" />
                  {detail.bloodGroup}
                </Badge>
                <Badge
                  variant="outline"
                  className={cn(
                    "capitalize",
                    DONATION_STATUS_STYLES[detail.status] ??
                      DONATION_STATUS_STYLES.pending
                  )}
                >
                  {detail.status}
                </Badge>
                <Badge
                  variant="outline"
                  className={cn(
                    "capitalize",
                    URGENCY_STYLES[detail.urgency] ?? URGENCY_STYLES.standard
                  )}
                >
                  {detail.urgency}
                </Badge>
              </div>
            </div>

            <CardTitle className="mt-4 font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
              Blood Needed for {detail.recipientName}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-6 pt-6">
            {/* Core Schedule & Location Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Hospital className="h-4 w-4 text-[#B91C1C]" />
                  Hospital Name
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                  {detail.hospitalName}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <MapPin className="h-4 w-4 text-[#B91C1C]" />
                  Location (District / Upazila)
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                  {detail.recipientUpazila}, {detail.recipientDistrict}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 sm:col-span-2">
                <p className="text-xs font-medium text-slate-500">
                  Full Address Line
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                  {detail.fullAddress}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Calendar className="h-4 w-4 text-[#B91C1C]" />
                  Donation Date
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0F172A] tabular-nums">
                  {detail.donationDate}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Clock className="h-4 w-4 text-[#B91C1C]" />
                  Donation Time
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0F172A] tabular-nums">
                  {detail.donationTime}
                </p>
              </div>
            </div>

            {/* Request Message */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="font-heading text-base font-bold text-[#0F172A]">
                Request Message
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {detail.requestMessage}
              </p>
            </div>

            {/* Requester Info */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <User className="h-4 w-4 text-slate-400" />
                  Requested By
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                  {detail.requesterName}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                  <Mail className="h-3.5 w-3.5" />
                  {detail.requesterEmail}
                </p>
              </div>

              {canSeePhone && detail.contactPhone ? (
                <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4">
                  <p className="flex items-center gap-2 text-xs font-medium text-[#065F46]">
                    <Phone className="h-4 w-4" />
                    Contact Phone
                  </p>
                  <p className="mt-1 font-heading text-base font-bold text-[#065F46] tabular-nums">
                    {detail.contactPhone}
                  </p>
                </div>
              ) : null}
            </div>

            {/* Accepted Donor Info (shown once inprogress/done) */}
            {detail.donorName && detail.donorEmail && (
              <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#1E40AF]">
                  Confirmed Donor
                </p>
                <p className="mt-1 text-sm font-bold text-[#0F172A]">
                  {detail.donorName}
                </p>
                <p className="text-xs text-slate-600">{detail.donorEmail}</p>
              </div>
            )}

            {/* Blocked / Owner Hints */}
            {detail.status === "pending" && isBlocked && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
                <p>
                  Your account is currently blocked and cannot confirm blood
                  donations.
                </p>
              </div>
            )}

            {detail.status === "pending" && isOwner && (
              <p className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-sm text-slate-600">
                This is your own donation request. You can manage or edit it
                from your dashboard.
              </p>
            )}

            {/* Donate Action */}
            {canDonate && (
              <div className="flex justify-end border-t border-slate-100 pt-5">
                <Button
                  type="button"
                  size="lg"
                  onClick={() => setDialogOpen(true)}
                  className="w-full bg-[#B91C1C] text-white hover:bg-[#991B1B] sm:w-auto"
                >
                  <HeartHandshake className="mr-2 h-5 w-5" />
                  Donate
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Donate Confirmation Modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold text-[#0F172A]">
              Confirm Your Donation
            </DialogTitle>
            <DialogDescription>
              Confirming will change this request status from{" "}
              <span className="font-semibold text-[#92400E]">pending</span> to{" "}
              <span className="font-semibold text-[#1E40AF]">in progress</span>{" "}
              and share your details with the requester.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirmDonate} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="donor-name">Donor Name</Label>
              <Input
                id="donor-name"
                value={user?.name ?? ""}
                readOnly
                className="bg-slate-50 text-slate-700"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="donor-email">Donor Email</Label>
              <Input
                id="donor-email"
                value={user?.email ?? ""}
                readOnly
                className="bg-slate-50 text-slate-700"
              />
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={confirming}
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={confirming}
                className="bg-[#B91C1C] text-white hover:bg-[#991B1B]"
              >
                {confirming && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {confirming ? "Confirming..." : "Confirm"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}

export default function DonationRequestDetailPage() {
  return (
    <PublicShell>
      <AuthGuard>
        <RequestDetailsContent />
      </AuthGuard>
    </PublicShell>
  );
}