"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  HeartHandshake,
  CircleDollarSign,
} from "lucide-react";

import { BrandLogo } from "@/components/shared/BrandLogo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut, useSession } from "@/lib/auth-client";
import type { UserRole } from "@/lib/status-styles";
import { cn } from "cn";

interface NavItem {
  href: string;
  label: string;
  icon: typeof HeartHandshake;
  /** `authOnly` items are only shown to signed-in users. */
  authOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/donation-requests", label: "Donation Requests", icon: HeartHandshake },
  { href: "/funding", label: "Funding", icon: CircleDollarSign, authOnly: true },
];

const ROLE_STYLES: Record<UserRole, string> = {
  admin: "border-[#FECACA] bg-[#B91C1C] text-white",
  volunteer: "border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]",
  donor: "border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]",
};

/** Active-route highlight (nested routes count as active too). */
function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({
  href,
  label,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  active: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative rounded-md px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-[#B91C1C]/25",
        active ? "text-[#B91C1C]" : "text-[#334155] hover:text-[#B91C1C]"
      )}
    >
      {label}
      {active && (
        <span
          aria-hidden
          className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-[#B91C1C]"
        />
      )}
    </Link>
  );
}

function UserAvatar({
  name,
  avatar,
  size = "md",
}: {
  name: string;
  avatar: string;
  size?: "sm" | "md";
}) {
  const initials =
    name
      .split(" ")
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?";

  const dimension = size === "sm" ? "size-8 text-xs" : "size-9 text-sm";

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#FECACA] bg-[#FEF2F2] font-heading font-extrabold text-[#B91C1C]",
        dimension
      )}
    >
      {avatar.startsWith("http") ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatar} alt={name} className="size-full object-cover" />
      ) : (
        initials
      )}
    </span>
  );
}

/**
 * Sticky public navbar.
 *
 * Auth-aware per Assignment-10: a circular skeleton while `isPending`
 * (no Login → Avatar flash on hard reload), `Login` button when signed out,
 * and an avatar dropdown (Dashboard + Logout) when signed in.
 *
 * Never rendered on `/dashboard/*` — that surface is wrapped by AuthGuard.
 */
export function Navbar() {
  const { data: session, isPending } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const user = session?.user;
  const isLoggedIn = !!user;
  const role = (user?.role ?? "donor") as UserRole;
  const name = user?.name ?? "";
  const email = user?.email ?? "";
  const avatar = typeof user?.avatar === "string" ? user.avatar : "";

  const visibleItems = NAV_ITEMS.filter((item) => !item.authOnly || isLoggedIn);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut();
      toast.success("Signed out successfully.");
      setSheetOpen(false);
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  /** Right-hand auth cluster shared by desktop bar and mobile sheet. */
  const authCluster = (onNavigate?: () => void) => {
    if (isPending) {
      return <Skeleton className="size-9 rounded-full" aria-label="Loading session" />;
    }

    if (!isLoggedIn) {
      return (
        <div className="flex items-center gap-2">
          <Button
            render={<Link href="/register" onClick={onNavigate} />}
            variant="outline"
            className="hidden border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#B91C1C] hover:text-[#B91C1C] sm:inline-flex"
          >
            Register
          </Button>
          <Button
            render={<Link href="/login" onClick={onNavigate} />}
            className="bg-[#B91C1C] px-4 font-semibold text-white hover:bg-[#991B1B] focus-visible:ring-3 focus-visible:ring-[#B91C1C]/30"
          >
            Login
          </Button>
        </div>
      );
    }

    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Open account menu"
          className="flex size-9 items-center justify-center rounded-full outline-none transition-shadow focus-visible:ring-3 focus-visible:ring-[#B91C1C]/30"
        >
          <UserAvatar name={name} avatar={avatar} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64 p-2">
          <div className="flex items-center gap-3 px-1.5 py-2">
            <UserAvatar name={name} avatar={avatar} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#0F172A]">
                {name || "VitalDrop user"}
              </p>
              <p className="truncate text-xs text-[#64748B]">{email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-1.5 pb-2">
            <span
              className={cn(
                "inline-flex h-5 items-center rounded-full border px-2 text-[11px] font-semibold uppercase tracking-wide",
                ROLE_STYLES[role]
              )}
            >
              {role}
            </span>
            <span className="inline-flex h-5 items-center rounded-full border border-[#A7F3D0] bg-[#D1FAE5] px-2 text-[11px] font-semibold uppercase tracking-wide text-[#065F46]">
              {user?.status === "blocked" ? "blocked" : "active"}
            </span>
          </div>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => {
              onNavigate?.();
              router.push("/dashboard");
            }}
            className="gap-2.5 text-[#0F172A]"
          >
            <LayoutDashboard className="text-[#B91C1C]" aria-hidden />
            Dashboard
          </DropdownMenuItem>

          <DropdownMenuItem
            variant="destructive"
            disabled={isLoggingOut}
            onClick={() => {
              onNavigate?.();
              void handleLogout();
            }}
            className="gap-2.5"
          >
            <LogOut aria-hidden />
            {isLoggingOut ? "Signing out…" : "Logout"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <BrandLogo />

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {visibleItems.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              active={isActive(pathname, item.href)}
            />
          ))}
        </nav>

        <div className="hidden items-center md:flex">{authCluster()}</div>

        {/* Mobile trigger */}
        <div className="flex items-center gap-2 md:hidden">
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger
              aria-label="Open navigation menu"
              className="flex size-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] outline-none transition-colors hover:border-[#B91C1C] hover:text-[#B91C1C] focus-visible:ring-3 focus-visible:ring-[#B91C1C]/25"
            >
              <Menu className="size-5" aria-hidden />
            </SheetTrigger>
            <SheetContent side="right" className="w-80 max-w-[85vw] p-0">
              <SheetHeader className="border-b border-[#E2E8F0] px-5 py-4">
                <BrandLogo />
                <SheetTitle className="sr-only">Navigation menu</SheetTitle>
              </SheetHeader>

              <nav
                className="flex flex-col gap-1 px-3 py-4"
                aria-label="Mobile navigation"
              >
                {visibleItems.map((item) => (
                  <NavLink
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    active={isActive(pathname, item.href)}
                    onNavigate={() => setSheetOpen(false)}
                  />
                ))}
              </nav>

              <div className="mt-auto border-t border-[#E2E8F0] px-4 py-4">
                {authCluster(() => setSheetOpen(false))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
