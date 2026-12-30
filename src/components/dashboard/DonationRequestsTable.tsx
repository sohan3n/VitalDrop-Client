"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  Loader2,
  Pencil,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { DONATION_STATUS_STYLES, type DonationStatus } from "@/lib/status-styles";
import { cn } from "@/lib/utils";
import type { DonationRequestDetail } from "@/types/request";

interface DonationRequestsTableProps {
  requests: DonationRequestDetail[];
  onRefresh: () => void;
  /** Volunteers can ONLY update status (no edit or delete actions). */
  statusOnly?: boolean;
}

export function DonationRequestsTable({
  requests,
  onRefresh,
  statusOnly = false,
}: DonationRequestsTableProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DonationRequestDetail | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  async function handleStatusChange(id: string, status: DonationStatus) {
    setBusyId(`${id}-${status}`);
    try {
      await apiFetch(`/api/requests/${id}/status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status }),
      });
      toast.success(`Status updated to "${status}".`);
      onRefresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update status."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/requests/${deleteTarget.id}`, {
        method: "DELETE",
        auth: true,
      });
      toast.success("Donation request deleted.");
      setDeleteTarget(null);
      onRefresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete request."
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
              <TableHead className="font-semibold text-[#0F172A]">Recipient</TableHead>
              <TableHead className="font-semibold text-[#0F172A]">Location</TableHead>
              <TableHead className="font-semibold text-[#0F172A]">Date & Time</TableHead>
              <TableHead className="font-semibold text-[#0F172A]">Blood Group</TableHead>
              <TableHead className="font-semibold text-[#0F172A]">Status</TableHead>
              <TableHead className="font-semibold text-[#0F172A]">Donor Info</TableHead>
              <TableHead className="text-right font-semibold text-[#0F172A]">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {requests.map((item) => {
              const showStatusButtons = item.status === "inprogress";
              return (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-[#0F172A]">
                    {item.recipientName}
                  </TableCell>

                  <TableCell className="text-sm text-slate-600">
                    {item.recipientUpazila}, {item.recipientDistrict}
                  </TableCell>

                  <TableCell className="whitespace-nowrap text-sm text-slate-600 tabular-nums">
                    <div>{item.donationDate}</div>
                    <div className="text-xs text-slate-500">{item.donationTime}</div>
                  </TableCell>

                  <TableCell>
                    <Badge className="border border-[#FECACA] bg-[#FEF2F2] font-heading font-bold text-[#B91C1C] hover:bg-[#FEF2F2]">
                      {item.bloodGroup}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col items-start gap-1.5">
                      <Badge
                        variant="outline"
                        className={cn(
                          "capitalize",
                          DONATION_STATUS_STYLES[item.status] ??
                            DONATION_STATUS_STYLES.pending
                        )}
                      >
                        {item.status}
                      </Badge>

                      {/* Done & Cancel buttons ONLY appear while status === "inprogress" */}
                      {showStatusButtons && (
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={busyId !== null}
                            onClick={() => handleStatusChange(item.id, "done")}
                            className="h-7 border-[#A7F3D0] bg-[#ECFDF5] px-2 text-xs text-[#065F46] hover:bg-[#D1FAE5]"
                          >
                            {busyId === `${item.id}-done` ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <>
                                <CheckCircle2 className="mr-1 h-3 w-3" />
                                Done
                              </>
                            )}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={busyId !== null}
                            onClick={() => handleStatusChange(item.id, "canceled")}
                            className="h-7 border-[#FECACA] bg-[#FEF2F2] px-2 text-xs text-[#991B1B] hover:bg-[#FEE2E2]"
                          >
                            {busyId === `${item.id}-canceled` ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <>
                                <XCircle className="mr-1 h-3 w-3" />
                                Cancel
                              </>
                            )}
                          </Button>
                        </div>
                      )}
                    </div>
                  </TableCell>

                  <TableCell className="text-sm">
                    {item.status === "inprogress" && item.donorName && item.donorEmail ? (
                      <div>
                        <p className="font-medium text-[#0F172A]">{item.donorName}</p>
                        <p className="text-xs text-slate-500">{item.donorEmail}</p>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Link
                        href={`/donation-requests/${item.id}`}
                        title="View details"
                        className={cn(
                          buttonVariants({ variant: "outline", size: "sm" }),
                          "h-8 px-2.5 border-slate-200"
                        )}
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Link>

                      {!statusOnly && (
                        <>
                          <Link
                            href={`/dashboard/edit-request/${item.id}`}
                            title="Edit request"
                            className={cn(
                              buttonVariants({ variant: "outline", size: "sm" }),
                              "h-8 px-2.5 border-slate-200"
                            )}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Link>

                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            title="Delete request"
                            onClick={() => setDeleteTarget(item)}
                            className="h-8 border-[#FECACA] px-2.5 text-[#B91C1C] hover:bg-[#FEF2F2]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold text-[#0F172A]">
              Delete Donation Request?
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete the blood request for{" "}
              <span className="font-semibold text-[#0F172A]">
                {deleteTarget?.recipientName}
              </span>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="bg-[#B91C1C] text-white hover:bg-[#991B1B]"
            >
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {deleting ? "Deleting..." : "Confirm Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}