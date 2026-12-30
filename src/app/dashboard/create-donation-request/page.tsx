"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { DISTRICTS, getUpazilasByDistrictName } from "@/lib/geocode";
import { BLOOD_GROUPS } from "@/lib/status-styles";

const createRequestFormSchema = z.object({
  recipientName: z.string().trim().min(2, "Recipient name is required"),
  recipientDistrict: z.string().trim().min(2, "Select a district"),
  recipientUpazila: z.string().trim().min(2, "Select an upazila"),
  hospitalName: z.string().trim().min(2, "Hospital name is required"),
  fullAddress: z.string().trim().min(5, "Full address line is required"),
  bloodGroup: z.enum(BLOOD_GROUPS, { message: "Select a blood group" }),
  donationDate: z.string().trim().min(4, "Donation date is required"),
  donationTime: z.string().trim().min(2, "Donation time is required"),
  requestMessage: z
    .string()
    .trim()
    .min(10, "Please explain why blood is needed (min 10 characters)"),
  urgency: z.enum(["standard", "urgent", "critical"]),
  contactPhone: z.string().trim().max(25).optional(),
});

type FormValues = z.infer<typeof createRequestFormSchema>;

export default function CreateDonationRequestPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [submitting, setSubmitting] = useState(false);

  const user = session?.user as
    | { name?: string; email?: string; role?: string; status?: string }
    | undefined;
  const isBlocked = user?.status === "blocked";

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(createRequestFormSchema),
    defaultValues: {
      recipientName: "",
      recipientDistrict: "",
      recipientUpazila: "",
      hospitalName: "",
      fullAddress: "",
      bloodGroup: undefined,
      donationDate: "",
      donationTime: "",
      requestMessage: "",
      urgency: "standard",
      contactPhone: "",
    },
  });

  const selectedDistrict = watch("recipientDistrict");
  const selectedUpazila = watch("recipientUpazila");
  const selectedBloodGroup = watch("bloodGroup");
  const selectedUrgency = watch("urgency");
  const upazilas = selectedDistrict ? getUpazilasByDistrictName(selectedDistrict) : [];

  async function onSubmit(values: FormValues) {
    if (isBlocked) {
      toast.error("Blocked accounts cannot create donation requests.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/api/requests", {
        method: "POST",
        auth: true,
        body: JSON.stringify(values),
      });
      toast.success("Donation request created successfully!");
      router.push(
        user?.role === "donor"
          ? "/dashboard/my-donation-requests"
          : "/dashboard/all-blood-donation-request"
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not create donation request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
          Create Donation Request
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Provide accurate hospital and patient details so nearby donors can
          respond quickly. Status is automatically set to{" "}
          <span className="font-semibold text-[#92400E]">pending</span>.
        </p>
      </div>

      {isBlocked && (
        <div className="flex items-start gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            Your account is currently <strong>blocked</strong>. Only active
            users can create new donation requests.
          </p>
        </div>
      )}

      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading text-lg font-bold text-[#0F172A]">
            Request Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="requester-name">Requester Name</Label>
                <Input
                  id="requester-name"
                  value={user?.name ?? ""}
                  readOnly
                  className="bg-slate-100 text-slate-600"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="requester-email">Requester Email</Label>
                <Input
                  id="requester-email"
                  value={user?.email ?? ""}
                  readOnly
                  className="bg-slate-100 text-slate-600"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="recipient-name">Recipient Name</Label>
                <Input
                  id="recipient-name"
                  placeholder="Patient full name"
                  {...register("recipientName")}
                />
                {errors.recipientName && (
                  <p className="text-xs text-[#B91C1C]">
                    {errors.recipientName.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="blood-group">Blood Group</Label>
                <Select
                  value={selectedBloodGroup || undefined}
                  onValueChange={(value) =>
                    setValue(
                      "bloodGroup",
                      value as FormValues["bloodGroup"],
                      { shouldValidate: true }
                    )
                  }
                >
                  <SelectTrigger id="blood-group" className="w-full bg-white">
                    <SelectValue placeholder="Select blood group" />
                  </SelectTrigger>
                  <SelectContent>
                    {BLOOD_GROUPS.map((group) => (
                      <SelectItem key={group} value={group}>
                        {group}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.bloodGroup && (
                  <p className="text-xs text-[#B91C1C]">
                    {errors.bloodGroup.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="recipient-district">Recipient District</Label>
                <Select
                  value={selectedDistrict || undefined}
                  onValueChange={(value) => {
                    setValue("recipientDistrict", value ?? "", {
                      shouldValidate: true,
                    });
                    setValue("recipientUpazila", "", { shouldValidate: false });
                  }}
                >
                  <SelectTrigger id="recipient-district" className="w-full bg-white">
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    {DISTRICTS.map((item) => (
                      <SelectItem key={item.id} value={item.name}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.recipientDistrict && (
                  <p className="text-xs text-[#B91C1C]">
                    {errors.recipientDistrict.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="recipient-upazila">Recipient Upazila</Label>
                <Select
                  value={selectedUpazila || undefined}
                  disabled={!selectedDistrict}
                  onValueChange={(value) =>
                    setValue("recipientUpazila", value ?? "", {
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger id="recipient-upazila" className="w-full bg-white">
                    <SelectValue
                      placeholder={
                        selectedDistrict ? "Select upazila" : "Select district first"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {upazilas.map((item) => (
                      <SelectItem key={item.id} value={item.name}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.recipientUpazila && (
                  <p className="text-xs text-[#B91C1C]">
                    {errors.recipientUpazila.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="hospital-name">Hospital Name</Label>
                <Input
                  id="hospital-name"
                  placeholder="e.g., Dhaka Medical College Hospital"
                  {...register("hospitalName")}
                />
                {errors.hospitalName && (
                  <p className="text-xs text-[#B91C1C]">
                    {errors.hospitalName.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="full-address">Full Address Line</Label>
                <Input
                  id="full-address"
                  placeholder="e.g., Zahir Raihan Rd, Dhaka"
                  {...register("fullAddress")}
                />
                {errors.fullAddress && (
                  <p className="text-xs text-[#B91C1C]">
                    {errors.fullAddress.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="donation-date">Donation Date</Label>
                <Input
                  id="donation-date"
                  type="date"
                  {...register("donationDate")}
                />
                {errors.donationDate && (
                  <p className="text-xs text-[#B91C1C]">
                    {errors.donationDate.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="donation-time">Donation Time</Label>
                <Input
                  id="donation-time"
                  type="time"
                  {...register("donationTime")}
                />
                {errors.donationTime && (
                  <p className="text-xs text-[#B91C1C]">
                    {errors.donationTime.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="urgency">Urgency Level (Optional)</Label>
                <Select
                  value={selectedUrgency}
                  onValueChange={(value) =>
                    setValue(
                      "urgency",
                      (value as FormValues["urgency"]) ?? "standard"
                    )
                  }
                >
                  <SelectTrigger id="urgency" className="w-full bg-white">
                    <SelectValue placeholder="Standard" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contact-phone">
                  Contact Phone (Optional — hidden until accepted)
                </Label>
                <Input
                  id="contact-phone"
                  placeholder="+880 1XXX-XXXXXX"
                  {...register("contactPhone")}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="request-message">Request Message</Label>
              <Textarea
                id="request-message"
                rows={4}
                placeholder="Write why blood is needed in detail..."
                {...register("requestMessage")}
              />
              {errors.requestMessage && (
                <p className="text-xs text-[#B91C1C]">
                  {errors.requestMessage.message}
                </p>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                disabled={isBlocked || submitting}
                className="w-full bg-[#B91C1C] text-white hover:bg-[#991B1B] sm:w-auto"
              >
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {submitting ? "Submitting..." : "Request"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}