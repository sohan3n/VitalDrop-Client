"use client";

/**
 * TEMPORARY STUB — Step 1 verification only.
 *
 * This page is a minimal signed-in surface used to prove that:
 *   1. Better Auth session hydration survives a hard reload (AuthGuard),
 *   2. every custom registration field round-trips to MongoDB,
 *   3. the Express API accepts our Better Auth JWT (JWKS verification).
 *
 * It will be REPLACED in Step 5 by the full role-based sidebar dashboard
 * (donor / volunteer / admin views).
 */

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Activity,
  Droplet,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import AuthGuard from "@/components/auth/AuthGuard";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { Button } from "@/components/ui/button";
import { ApiError, apiFetch } from "@/lib/api";
import { signOut, useSession } from "@/lib/auth-client";
import {
  USER_STATUS_STYLES,
  type UserRole,
  type UserStatus,
} from "@/lib/status-styles";

const ROLE_STYLES: Record<UserRole, string> = {
  admin: "border-[#B91C1C] bg-[#B91C1C] text-white",
  volunteer: "border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]",
  donor: "border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]",
};

interface MeResponse {
  success: boolean;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    status: string;
    bloodGroup: string;
    district: string;
    upazila: string;
    isAvailable: boolean;
  };
}

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white">
        <Icon className="size-4 text-[#B91C1C]" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-[#64748B]">{label}</p>
        <p className="truncate text-sm font-semibold text-[#0F172A]">{value}</p>
      </div>
    </div>
  );
}

function DashboardContent() {
  const { data: session } = useSession();
  const router = useRouter();

  const [isTesting, setIsTesting] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const user = session?.user;
  const role = (user?.role ?? "donor") as UserRole;
  const status = (user?.status ?? "active") as UserStatus;
  const avatar = typeof user?.avatar === "string" ? user.avatar : "";
  const initials = (user?.name ?? "?")
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const testServerAuth = async () => {
    setIsTesting(true);
    try {
      const response = await apiFetch<MeResponse>("/api/auth-check/me", {
        auth: true,
      });
      toast.success(
        `Server verified JWT → ${response.user.email} · ${response.user.role}`
      );
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(`Server responded ${error.status}: ${error.message}`);
      } else {
        toast.error("Could not reach the VitalDrop API.");
      }
    } finally {
      setIsTesting(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut();
      toast.success("Signed out.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span className="hidden text-sm text-[#94A3B8] sm:inline">/ dashboard</span>
          </div>
          <Button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            variant="outline"
            className="gap-2 border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#B91C1C] hover:text-[#B91C1C]"
          >
            {isLoggingOut ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <LogOut className="size-4" aria-hidden />
            )}
            Logout
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_20px_45px_-32px_rgba(15,23,42,0.5)]">
          <div className="flex flex-wrap items-start gap-5">
            <span className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#FECACA] bg-[#FEF2F2]">
              {avatar.startsWith("http") ? (
                <Image
                  src={avatar}
                  alt={user.name || "Donor avatar"}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                <span className="font-heading text-xl font-extrabold text-[#B91C1C]">
                  {initials || "?"}
                </span>
              )}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-2xl font-extrabold text-[#0F172A]">
                  {user.name}
                </h1>
                <span
                  className={`inline-flex h-5 items-center rounded-full border px-2 text-xs font-medium ${ROLE_STYLES[role]}`}
                >
                  {role}
                </span>
                <span
                  className={`inline-flex h-5 items-center rounded-full border px-2 text-xs font-medium ${
                    USER_STATUS_STYLES[status] ?? USER_STATUS_STYLES.active
                  }`}
                >
                  {status}
                </span>
              </div>

              <p className="mt-1.5 flex items-center gap-2 text-sm text-[#64748B]">
                <Mail className="size-4 shrink-0 text-[#94A3B8]" aria-hidden />
                {user.email}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-[#B91C1C] px-3 text-xs font-bold text-white">
                  <Droplet className="size-3" aria-hidden />
                  {user.bloodGroup || "N/A"}
                </span>
                <span className="inline-flex h-6 items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-medium text-[#334155]">
                  <MapPin className="size-3 text-[#B91C1C]" aria-hidden />
                  {user.district || "—"}, {user.upazila || "—"}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <InfoItem icon={Droplet} label="Blood group" value={user.bloodGroup || "N/A"} />
            <InfoItem
              icon={MapPin}
              label="Location"
              value={`${user.district || "—"} / ${user.upazila || "—"}`}
            />
            <InfoItem
              icon={ShieldCheck}
              label="Availability"
              value={user.isAvailable === false ? "Unavailable" : "Available to donate"}
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E2E8F0] pt-6">
            <Button
              type="button"
              onClick={testServerAuth}
              disabled={isTesting}
              className="gap-2 bg-[#B91C1C] px-4 text-white hover:bg-[#991B1B] focus-visible:ring-3 focus-visible:ring-[#B91C1C]/30"
            >
              {isTesting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Activity className="size-4" aria-hidden />
              )}
              Test Server JWT Auth
            </Button>
            <p className="text-xs text-[#94A3B8]">
              Calls <code className="text-[#64748B]">GET /api/auth-check/me</code> with your
              Better Auth JWT — Express re-reads your live MongoDB record.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  );
}
