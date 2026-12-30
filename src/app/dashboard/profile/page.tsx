"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Clock,
  Loader2,
  Pencil,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { ProfileSkeleton } from "@/components/shared/PageSkeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
import { apiFetch } from "@/lib/api";
import { DISTRICTS, getUpazilasByDistrictName } from "@/lib/geocode";
import { uploadImageToImgBB } from "@/lib/imgbb";
import {
  BLOOD_GROUPS,
  USER_STATUS_STYLES,
  type UserRole,
  type UserStatus,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

interface ProfileData {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  role: UserRole;
  status: UserStatus;
  lastDonationDate: string;
  isAvailable: boolean;
}

interface ProfileResponse {
  success: boolean;
  data: ProfileData;
}

function getCooldown(lastDonationDate: string) {
  if (!lastDonationDate) return { eligible: true, daysLeft: 0 };
  const date = new Date(lastDonationDate);
  if (Number.isNaN(date.getTime())) return { eligible: true, daysLeft: 0 };
  const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  const daysLeft = Math.max(0, 90 - diffDays);
  return { eligible: daysLeft === 0, daysLeft };
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [form, setForm] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<ProfileResponse>("/api/users/profile", {
        auth: true,
      });
      setProfile(res.data);
      setForm(res.data);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load your profile."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !form) return;
    setUploadingAvatar(true);
    try {
      const url = await uploadImageToImgBB(file);
      setForm({ ...form, avatar: url });
      toast.success("Avatar uploaded. Click Save Changes to keep it.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Avatar upload failed."
      );
    } finally {
      setUploadingAvatar(false);
    }
  }

  function handleCancel() {
    setForm(profile);
    setIsEditing(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (!form.name.trim() || form.name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const res = await apiFetch<ProfileResponse>("/api/users/profile", {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({
          name: form.name.trim(),
          avatar: form.avatar,
          bloodGroup: form.bloodGroup,
          district: form.district,
          upazila: form.upazila,
          lastDonationDate: form.lastDonationDate,
          isAvailable: form.isAvailable,
        }),
      });
      setProfile(res.data);
      setForm(res.data);
      setIsEditing(false); // Return to read-only state per requirement
      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update profile."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading || !form || !profile) {
    return (
      <div className="mx-auto max-w-3xl">
        <ProfileSkeleton />
      </div>
    );
  }

  const upazilas = form.district ? getUpazilasByDistrictName(form.district) : [];
  const cooldown = getCooldown(form.lastDonationDate);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          View and manage your personal donor details. Your email address cannot
          be changed.
        </p>
      </div>

      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="h-16 w-16 border-2 border-[#FECACA]">
                <AvatarImage src={form.avatar || undefined} alt={form.name} />
                <AvatarFallback className="bg-[#FEF2F2] font-heading text-lg font-bold text-[#B91C1C]">
                  {getInitials(form.name)}
                </AvatarFallback>
              </Avatar>
              {isEditing && (
                <label
                  htmlFor="profile-avatar-upload"
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#B91C1C] text-white shadow hover:bg-[#991B1B]"
                  title="Change avatar"
                >
                  {uploadingAvatar ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Camera className="h-3.5 w-3.5" />
                  )}
                  <input
                    id="profile-avatar-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarChange}
                    disabled={uploadingAvatar}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div>
              <CardTitle className="font-heading text-xl font-bold text-[#0F172A]">
                {profile.name}
              </CardTitle>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <Badge className="border border-[#FECACA] bg-[#FEF2F2] font-heading font-bold text-[#B91C1C] hover:bg-[#FEF2F2]">
                  {profile.bloodGroup || "—"}
                </Badge>
                <Badge variant="outline" className="capitalize">
                  {profile.role}
                </Badge>
                <Badge
                  variant="outline"
                  className={cn(
                    "capitalize",
                    USER_STATUS_STYLES[profile.status] ?? USER_STATUS_STYLES.active
                  )}
                >
                  {profile.status}
                </Badge>
              </div>
            </div>
          </div>

          {!isEditing && (
            <Button
              type="button"
              onClick={() => setIsEditing(true)}
              className="shrink-0 bg-[#B91C1C] text-white hover:bg-[#991B1B]"
            >
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Button>
          )}
        </CardHeader>

        <CardContent className="pt-6">
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="profile-name">Full Name</Label>
                <Input
                  id="profile-name"
                  value={form.name}
                  disabled={!isEditing}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={!isEditing ? "bg-slate-50 text-slate-700" : "bg-white"}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-email">Email Address (Read-Only)</Label>
                <Input
                  id="profile-email"
                  value={form.email}
                  disabled
                  readOnly
                  className="bg-slate-100 text-slate-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-blood">Blood Group</Label>
                <Select
                  value={form.bloodGroup}
                  disabled={!isEditing}
                  onValueChange={(value) =>
                    setForm({ ...form, bloodGroup: value ?? form.bloodGroup })
                  }
                >
                  <SelectTrigger
                    id="profile-blood"
                    className={!isEditing ? "w-full bg-slate-50" : "w-full bg-white"}
                  >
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
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-last-donation">
                  Last Donation Date (Optional)
                </Label>
                <Input
                  id="profile-last-donation"
                  type="date"
                  value={form.lastDonationDate}
                  disabled={!isEditing}
                  onChange={(e) =>
                    setForm({ ...form, lastDonationDate: e.target.value })
                  }
                  className={!isEditing ? "bg-slate-50 text-slate-700" : "bg-white"}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-district">District</Label>
                <Select
                  value={form.district}
                  disabled={!isEditing}
                  onValueChange={(value) =>
                    setForm({ ...form, district: value ?? "", upazila: "" })
                  }
                >
                  <SelectTrigger
                    id="profile-district"
                    className={!isEditing ? "w-full bg-slate-50" : "w-full bg-white"}
                  >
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
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-upazila">Upazila</Label>
                <Select
                  value={form.upazila}
                  disabled={!isEditing || !form.district}
                  onValueChange={(value) =>
                    setForm({ ...form, upazila: value ?? "" })
                  }
                >
                  <SelectTrigger
                    id="profile-upazila"
                    className={!isEditing ? "w-full bg-slate-50" : "w-full bg-white"}
                  >
                    <SelectValue placeholder="Select upazila" />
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
            </div>

            {/* Bonus: 90-Day Cooldown Status + Availability Toggle */}
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5 text-sm">
                {cooldown.eligible ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-[#059669]" />
                    <span className="font-semibold text-[#065F46]">
                      Eligible to Donate Now
                    </span>
                  </>
                ) : (
                  <>
                    <Clock className="h-5 w-5 text-[#D97706]" />
                    <span className="font-semibold text-[#92400E]">
                      Cooldown Active — Eligible in {cooldown.daysLeft} days
                    </span>
                  </>
                )}
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  disabled={!isEditing}
                  onChange={(e) =>
                    setForm({ ...form, isAvailable: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#B91C1C]"
                />
                Available for donor search
              </label>
            </div>

            {isEditing && (
              <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving || uploadingAvatar}
                  onClick={handleCancel}
                >
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving || uploadingAvatar}
                  className="bg-[#B91C1C] text-white hover:bg-[#991B1B]"
                >
                  {saving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}