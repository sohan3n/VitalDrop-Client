"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { DISTRICTS, getUpazilasByDistrictName } from "@/lib/geocode";
import { BLOOD_GROUPS, type BloodGroup, type UrgencyLevel } from "@/lib/status-styles";
import { cn } from "@/lib/utils";
import type { DonationRequestDetail } from "@/types/request";

interface DetailResponse {
  success: boolean;
  data: DonationRequestDetail;
}

export default function EditRequestPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id ?? "";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<{
    recipientName: string;
    recipientDistrict: string;
    recipientUpazila: string;
    hospitalName: string;
    fullAddress: string;
    bloodGroup: BloodGroup;
    donationDate: string;
    donationTime: string;
    requestMessage: string;
    urgency: UrgencyLevel;
    contactPhone: string;
  } | null>(null);

  const loadExisting = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await apiFetch<DetailResponse>(`/api/requests/${id}`, {
        auth: true,
      });
      const d = res.data;
      setForm({
        recipientName: d.recipientName,
        recipientDistrict: d.recipientDistrict,
        recipientUpazila: d.recipientUpazila,
        hospitalName: d.hospitalName,
        fullAddress: d.fullAddress,
        bloodGroup: d.bloodGroup,
        donationDate: d.donationDate,
        donationTime: d.donationTime,
        requestMessage: d.requestMessage,
        urgency: d.urgency,
        contactPhone: d.contactPhone,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not load request."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadExisting();
  }, [loadExisting]);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      await apiFetch(`/api/requests/${id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify(form),
      });
      toast.success("Donation request updated successfully.");
      router.back();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update request."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading || !form) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const upazilas = form.recipientDistrict
    ? getUpazilasByDistrictName(form.recipientDistrict)
    : [];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/dashboard"
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "text-slate-600 hover:text-[#0F172A]"
        )}
      >
        <ArrowLeft className="mr-1.5 h-4 w-4" />
        Back to Dashboard
      </Link>

      <h1 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
        Edit Donation Request
      </h1>

      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading text-lg font-bold text-[#0F172A]">
            Update Request Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdate} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-recipient">Recipient Name</Label>
                <Input
                  id="edit-recipient"
                  value={form.recipientName}
                  onChange={(e) =>
                    setForm({ ...form, recipientName: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-blood">Blood Group</Label>
                <Select
                  value={form.bloodGroup}
                  onValueChange={(value) =>
                    setForm({ ...form, bloodGroup: (value as BloodGroup) ?? form.bloodGroup })
                  }
                >
                  <SelectTrigger id="edit-blood" className="w-full bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BLOOD_GROUPS.map((g) => (
                      <SelectItem key={g} value={g}>
                        {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-district">Recipient District</Label>
                <Select
                  value={form.recipientDistrict}
                  onValueChange={(value) =>
                    setForm({
                      ...form,
                      recipientDistrict: value ?? "",
                      recipientUpazila: "",
                    })
                  }
                >
                  <SelectTrigger id="edit-district" className="w-full bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DISTRICTS.map((item) => (
                      <SelectItem key={item.id} value={item.name}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-upazila">Recipient Upazila</Label>
                <Select
                  value={form.recipientUpazila}
                  disabled={!form.recipientDistrict}
                  onValueChange={(value) =>
                    setForm({ ...form, recipientUpazila: value ?? "" })
                  }
                >
                  <SelectTrigger id="edit-upazila" className="w-full bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {upazilas.map((item) => (
                      <SelectItem key={item.id} value={item.name}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="edit-hospital">Hospital Name</Label>
                <Input
                  id="edit-hospital"
                  value={form.hospitalName}
                  onChange={(e) =>
                    setForm({ ...form, hospitalName: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="edit-address">Full Address Line</Label>
                <Input
                  id="edit-address"
                  value={form.fullAddress}
                  onChange={(e) =>
                    setForm({ ...form, fullAddress: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-date">Donation Date</Label>
                <Input
                  id="edit-date"
                  type="date"
                  value={form.donationDate}
                  onChange={(e) =>
                    setForm({ ...form, donationDate: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-time">Donation Time</Label>
                <Input
                  id="edit-time"
                  type="time"
                  value={form.donationTime}
                  onChange={(e) =>
                    setForm({ ...form, donationTime: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-urgency">Urgency Level</Label>
                <Select
                  value={form.urgency}
                  onValueChange={(value) =>
                    setForm({ ...form, urgency: (value as UrgencyLevel) ?? "standard" })
                  }
                >
                  <SelectTrigger id="edit-urgency" className="w-full bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-phone">Contact Phone</Label>
                <Input
                  id="edit-phone"
                  value={form.contactPhone}
                  onChange={(e) =>
                    setForm({ ...form, contactPhone: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-message">Request Message</Label>
              <Textarea
                id="edit-message"
                rows={4}
                value={form.requestMessage}
                onChange={(e) =>
                  setForm({ ...form, requestMessage: e.target.value })
                }
                required
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                disabled={saving}
                className="w-full bg-[#B91C1C] text-white hover:bg-[#991B1B] sm:w-auto"
              >
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {saving ? "Updating..." : "Update Donation Request"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}