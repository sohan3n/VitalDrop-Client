"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { ArrowRight, Loader2, ShieldAlert } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import type { UserRole } from "@/lib/status-styles";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { Skeleton } from "@/components/ui/skeleton";

interface AuthGuardProps {
  children: ReactNode;
  /** When provided, users without one of these roles see an Access Denied state. */
  allowedRoles?: UserRole[];
}

/**
 * Reload-safe private route wrapper.
 *
 * While Better Auth is hydrating (`isPending`) we render a polished loading
 * state — we never bounce a logged-in user to `/login`. The redirect only
 * happens once the session is definitively resolved as missing.
 */
function SessionLoading({ message = "Securing your session…" }: { message?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.35)]">
        <div className="flex flex-col items-center gap-6">
          <BrandLogo />
          <div className="flex items-center gap-2 text-sm text-[#64748B]">
            <Loader2 className="size-4 animate-spin text-[#B91C1C]" aria-hidden />
            <span>{message}</span>
          </div>
          <div className="w-full space-y-3" aria-hidden>
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-2/3" />
          </div>
        </div>
      </div>
    </div>
  );
}

function AccessDenied({ role }: { role: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-[0_10px_30px_-18px_rgba(15,23,42,0.35)]">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#FEF2F2]">
          <ShieldAlert className="size-6 text-[#B91C1C]" aria-hidden />
        </span>
        <h1 className="mt-4 font-heading text-xl font-bold text-[#0F172A]">Access denied</h1>
        <p className="mt-2 text-sm text-[#64748B]">
          Your account role ({role}) does not have permission to view this page.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-[#B91C1C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#991B1B] focus-visible:ring-3 focus-visible:ring-[#B91C1C]/30 focus-visible:outline-none"
        >
          Back to dashboard
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

export default function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const user = session?.user;
  const role = (user?.role ?? "donor") as UserRole;

  useEffect(() => {
    if (isPending || session) return;
    const callbackUrl = encodeURIComponent(pathname || "/dashboard");
    router.replace(`/login?callbackUrl=${callbackUrl}`);
  }, [isPending, session, router, pathname]);

  // Still hydrating (or redirecting): never flash the login page.
  if (isPending || !session) {
    return <SessionLoading />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <AccessDenied role={role} />;
  }

  return <>{children}</>;
}
