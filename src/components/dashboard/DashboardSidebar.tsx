"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Droplet,
  Home,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  PlusCircle,
  UserCircle2,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { signOut, useSession } from "@/lib/auth-client";
import { USER_STATUS_STYLES, type UserRole, type UserStatus } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: UserRole[];
}

const DASHBOARD_LINKS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Profile", href: "/dashboard/profile", icon: UserCircle2 },
  {
    label: "My Requests",
    href: "/dashboard/my-donation-requests",
    icon: ListChecks,
    roles: ["donor"],
  },
  {
    label: "Create Request",
    href: "/dashboard/create-donation-request",
    icon: PlusCircle,
    roles: ["donor", "volunteer", "admin"],
  },
  {
    label: "All Blood Requests",
    href: "/dashboard/all-blood-donation-request",
    icon: Droplet,
    roles: ["admin", "volunteer"],
  },
  {
    label: "All Users",
    href: "/dashboard/all-users",
    icon: Users,
    roles: ["admin"],
  },
];

const PUBLIC_LINKS: NavItem[] = [
  { label: "Home", href: "/", icon: Home },
  { label: "Public Requests", href: "/donation-requests", icon: Droplet },
  { label: "Funding", href: "/funding", icon: Wallet },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  const user = session?.user as
    | {
        name?: string;
        email?: string;
        avatar?: string;
        image?: string;
        role?: UserRole;
        status?: UserStatus;
      }
    | undefined;

  const role: UserRole = user?.role ?? "donor";
  const status: UserStatus = user?.status ?? "active";
  const visibleDashboardLinks = DASHBOARD_LINKS.filter(
    (link) => !link.roles || link.roles.includes(role)
  );

  async function handleLogout() {
    await signOut();
    toast.success("Logged out successfully.");
    onNavigate?.();
    router.push("/login");
  }

  return (
    <div className="flex h-full flex-col bg-[#0F172A] text-slate-100">
      {/* Brand */}
      <div className="flex h-16 items-center gap-2.5 border-b border-slate-800 px-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2 font-heading text-lg font-extrabold tracking-tight text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B91C1C]">
            <Droplet className="h-4 w-4 fill-white text-white" />
          </span>
          Vital<span className="text-[#FCA5A5]">Drop</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Dashboard
          </p>
          <ul className="space-y-1">
            {visibleDashboardLinks.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-[#B91C1C] text-white"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <Separator className="bg-slate-800" />

        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Explore
          </p>
          <ul className="space-y-1">
            {PUBLIC_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* User Mini Profile + Logout */}
      <div className="border-t border-slate-800 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-lg bg-slate-800/70 p-2.5">
          <Avatar className="h-9 w-9 border border-slate-700">
            <AvatarImage
              src={user?.avatar || user?.image || undefined}
              alt={user?.name ?? "User"}
            />
            <AvatarFallback className="bg-[#B91C1C] text-xs font-bold text-white">
              {getInitials(user?.name ?? "VD")}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {user?.name ?? "VitalDrop User"}
            </p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="text-[11px] capitalize text-slate-300">{role}</span>
              <Badge
                variant="outline"
                className={cn(
                  "h-4 px-1.5 text-[10px] capitalize",
                  USER_STATUS_STYLES[status] ?? USER_STATUS_STYLES.active
                )}
              >
                {status}
              </Badge>
            </div>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          onClick={handleLogout}
          className="w-full justify-start text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <LogOut className="mr-2.5 h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}

export function DashboardSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile Sidebar Trigger (NO top navbar — just compact menu trigger) */}
      <div className="fixed left-4 top-4 z-40 lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            aria-label="Open dashboard menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0F172A] shadow-sm hover:bg-slate-50"
          >
            <Menu className="h-5 w-5" />
          </SheetTrigger>
          <SheetContent side="left" className="w-72 border-r-0 p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Dashboard Navigation</SheetTitle>
            </SheetHeader>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden h-screen w-64 shrink-0 lg:sticky lg:top-0 lg:block">
        <SidebarContent />
      </aside>
    </>
  );
}