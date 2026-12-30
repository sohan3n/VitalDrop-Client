"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserCog,
} from "lucide-react";

import AuthGuard from "@/components/auth/AuthGuard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000";

type UserRole = "donor" | "volunteer" | "admin";
type UserStatus = "active" | "blocked";

interface ManagedUser {
  id?: string;
  _id?: string;
  name?: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  avatar?: string;
  image?: string;
  bloodGroup?: string;
}

const LIMIT = 10;

async function getJwtToken(): Promise<string | null> {
  const res = await fetch("/api/auth/token", { cache: "no-store" });
  if (!res.ok) return null;
  const data = await res.json();
  return data?.token ?? null;
}

function getUserId(u: ManagedUser): string {
  return u._id ?? u.id ?? "";
}

function getInitials(name?: string, email?: string) {
  const source = name?.trim() || email?.trim() || "U";
  return source
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const ROLE_BADGE_CLASSES: Record<UserRole, string> = {
  admin: "border-red-200 bg-red-50 text-[#B91C1C]",
  volunteer: "border-blue-200 bg-blue-50 text-blue-700",
  donor: "border-slate-200 bg-slate-100 text-slate-700",
};

const STATUS_BADGE_CLASSES: Record<UserStatus, string> = {
  active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  blocked: "border-red-200 bg-red-50 text-red-700",
};

export default function AllUsersPage() {
  const { data: session } = authClient.useSession();
  const currentUser = session?.user as
    | { id?: string; email?: string; role?: UserRole }
    | undefined;
  const isAdmin = currentUser?.role === "admin";

  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | UserStatus>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = await getJwtToken();
      if (!token) {
        throw new Error("Session expired. Please sign in again.");
      }

      const params = new URLSearchParams({
        page: String(page),
        limit: String(LIMIT),
      });
      if (statusFilter !== "all") {
        params.set("status", statusFilter);
      }

      const res = await fetch(`${API_BASE}/api/admin/users?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json?.message || "Failed to load users.");
      }

      const items: ManagedUser[] = Array.isArray(json?.data) ? json.data : [];
      const meta = json?.meta ?? json?.pagination ?? {};

      setUsers(items);
      setTotal(typeof meta.total === "number" ? meta.total : items.length);
      setTotalPages(
        typeof meta.totalPages === "number"
          ? Math.max(1, meta.totalPages)
          : Math.max(1, Math.ceil((meta.total ?? items.length) / LIMIT))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin, page, statusFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleStatusChange = (value: string | null) => {
    setStatusFilter((value ?? "all") as "all" | UserStatus);
    setPage(1);
  };

  const updateUserStatus = async (target: ManagedUser, status: UserStatus) => {
    const id = getUserId(target);
    if (!id) return;

    setActionId(id);
    setError(null);
    setFeedback(null);

    try {
      const token = await getJwtToken();
      if (!token) throw new Error("Session expired. Please sign in again.");

      const res = await fetch(`${API_BASE}/api/admin/users/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json?.message || "Failed to update user status.");
      }

      setFeedback(
        `${target.name || target.email} is now ${status}.`
      );
      await fetchUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Status update failed."
      );
    } finally {
      setActionId(null);
    }
  };

  const updateUserRole = async (target: ManagedUser, role: UserRole) => {
    const id = getUserId(target);
    if (!id) return;

    setActionId(id);
    setError(null);
    setFeedback(null);

    try {
      const token = await getJwtToken();
      if (!token) throw new Error("Session expired. Please sign in again.");

      const res = await fetch(`${API_BASE}/api/admin/users/${id}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role }),
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json?.message || "Failed to update user role.");
      }

      setFeedback(
        `${target.name || target.email} is now a ${role}.`
      );
      await fetchUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Role update failed."
      );
    } finally {
      setActionId(null);
    }
  };

  return (
    <AuthGuard>
      {!isAdmin ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <h1 className="font-heading text-xl font-bold text-slate-900">
            Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Only administrators can view and manage platform users.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900">
              All Users
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage donor, volunteer, and admin accounts across VitalDrop.
            </p>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-slate-700">Status</span>
              <Select value={statusFilter} onValueChange={handleStatusChange}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All Users" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-medium text-slate-900">{users.length}</span>{" "}
              of <span className="font-medium text-slate-900">{total}</span>{" "}
              users
            </p>
          </div>

          {feedback && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              {feedback}
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Users Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/70">
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-10 text-center text-sm text-slate-500"
                    >
                      Loading users...
                    </TableCell>
                  </TableRow>
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-10 text-center text-sm text-slate-500"
                    >
                      No users found for this filter.
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((u) => {
                    const id = getUserId(u);
                    const isSelf =
                      u.email?.toLowerCase() ===
                        currentUser?.email?.toLowerCase() ||
                      (!!currentUser?.id && id === currentUser.id);
                    const busy = actionId === id;

                    return (
                      <TableRow key={id || u.email}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 border border-slate-200">
                              <AvatarImage
                                src={u.avatar || u.image || ""}
                                alt={u.name || u.email}
                              />
                              <AvatarFallback className="bg-red-50 text-xs font-semibold text-[#B91C1C]">
                                {getInitials(u.name, u.email)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900">
                                {u.name || "Unnamed User"}
                                {isSelf && (
                                  <span className="ml-2 text-xs font-normal text-slate-500">
                                    (You)
                                  </span>
                                )}
                              </p>
                              {u.bloodGroup && (
                                <p className="text-xs font-medium text-[#B91C1C]">
                                  {u.bloodGroup}
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="text-sm text-slate-600">
                          {u.email}
                        </TableCell>

                        <TableCell>
                          <Badge
                            variant="outline"
                            className={cn(
                              "capitalize",
                              ROLE_BADGE_CLASSES[u.role]
                            )}
                          >
                            {u.role}
                          </Badge>
                        </TableCell>

                        <TableCell>
                          <Badge
                            variant="outline"
                            className={cn(
                              "capitalize",
                              STATUS_BADGE_CLASSES[u.status]
                            )}
                          >
                            {u.status}
                          </Badge>
                        </TableCell>

                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              disabled={busy}
                              aria-label={`Actions for ${u.name || u.email}`}
                              className={cn(
                                buttonVariants({
                                  variant: "ghost",
                                  size: "icon",
                                }),
                                "h-8 w-8"
                              )}
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              {/* Base UI GroupLabel requires a Menu.Group ancestor (error #31 otherwise). */}
                              <DropdownMenuGroup>
                                <DropdownMenuLabel>
                                  Manage User
                                </DropdownMenuLabel>
                              </DropdownMenuGroup>
                              <DropdownMenuSeparator />

                              {u.status === "active" ? (
                                <DropdownMenuItem
                                  disabled={isSelf || busy}
                                  className="text-red-600 focus:text-red-700"
                                  onClick={() => updateUserStatus(u, "blocked")}
                                >
                                  <ShieldAlert className="mr-2 h-4 w-4" />
                                  Block User
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  disabled={isSelf || busy}
                                  className="text-emerald-700 focus:text-emerald-800"
                                  onClick={() => updateUserStatus(u, "active")}
                                >
                                  <ShieldCheck className="mr-2 h-4 w-4" />
                                  Unblock User
                                </DropdownMenuItem>
                              )}

                              <DropdownMenuSeparator />

                              {u.role !== "volunteer" && (
                                <DropdownMenuItem
                                  disabled={isSelf || busy}
                                  onClick={() =>
                                    updateUserRole(u, "volunteer")
                                  }
                                >
                                  <UserCheck className="mr-2 h-4 w-4" />
                                  Make Volunteer
                                </DropdownMenuItem>
                              )}

                              {u.role !== "admin" && (
                                <DropdownMenuItem
                                  disabled={isSelf || busy}
                                  onClick={() => updateUserRole(u, "admin")}
                                >
                                  <UserCog className="mr-2 h-4 w-4" />
                                  Make Admin
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <p className="text-sm text-slate-600">
                Page{" "}
                <span className="font-semibold text-slate-900">{page}</span> of{" "}
                <span className="font-semibold text-slate-900">
                  {totalPages}
                </span>
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages || loading}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </AuthGuard>
  );
}