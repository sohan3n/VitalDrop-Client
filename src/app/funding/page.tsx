"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  HandCoins,
  HeartHandshake,
  Landmark,
  XCircle,
} from "lucide-react";

import AuthGuard from "@/components/auth/AuthGuard";
import { PublicShell } from "@/components/shared/PublicShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000";

type FundingProvider = "sslcommerz" | "stripe";

interface FundingRecord {
  _id?: string;
  transactionId: string;
  provider: FundingProvider;
  amount: number;
  currency?: string;
  donorName: string;
  donorEmail?: string;
  createdAt: string;
}

const PRESET_AMOUNTS = [100, 500, 1000, 2500];
const LIMIT = 10;

async function getJwtToken(): Promise<string | null> {
  const res = await fetch("/api/auth/token", { cache: "no-store" });
  if (!res.ok) return null;
  const data = await res.json();
  return data?.token ?? null;
}

function FundingPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [fundings, setFundings] = useState<FundingRecord[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [banner, setBanner] = useState<{
    type: "success" | "failed" | "canceled";
    message: string;
  } | null>(null);

  // Modal state
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("500");
  const [provider, setProvider] = useState<FundingProvider>("sslcommerz");
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const fetchFundings = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const token = await getJwtToken();
      if (!token) {
        throw new Error("Session expired. Please sign in again.");
      }

      const res = await fetch(
        `${API_BASE}/api/fundings?page=${page}&limit=${LIMIT}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }
      );
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json?.message || "Failed to load funding history.");
      }

      const items: FundingRecord[] = Array.isArray(json?.data) ? json.data : [];
      const meta = json?.meta ?? {};

      setFundings(items);
      setTotal(Number(meta.total ?? items.length));
      setTotalPages(Math.max(1, Number(meta.totalPages ?? 1)));
      setTotalAmount(Number(meta.totalAmount ?? 0));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load funding history."
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  // Handle Stripe / SSLCommerz return query params
  useEffect(() => {
    const status = searchParams.get("status");
    const returnedProvider = searchParams.get("provider");
    const sessionId = searchParams.get("session_id");
    const tranId = searchParams.get("tran_id");

    if (!status) return;

    let cancelled = false;

    async function handleReturn() {
      if (status === "canceled") {
        if (!cancelled) {
          setBanner({
            type: "canceled",
            message: "Payment was canceled. No amount was charged.",
          });
          router.replace("/funding", { scroll: false });
        }
        return;
      }

      if (status === "failed") {
        if (!cancelled) {
          setBanner({
            type: "failed",
            message: "Payment verification failed. Please try again.",
          });
          router.replace("/funding", { scroll: false });
        }
        return;
      }

      if (status === "success" && returnedProvider === "stripe" && !sessionId) {
        if (!cancelled) {
          setBanner({
            type: "failed",
            message: "Could not verify Stripe payment. Please sign in and try again.",
          });
          router.replace("/funding", { scroll: false });
        }
        return;
      }

      if (status === "success" && returnedProvider === "stripe" && sessionId) {
        try {
          const token = await getJwtToken();
          if (!token) throw new Error("Please sign in again to verify payment.");

          const res = await fetch(
            `${API_BASE}/api/fundings/stripe/verify?session_id=${encodeURIComponent(
              sessionId
            )}`,
            {
              headers: { Authorization: `Bearer ${token}` },
              cache: "no-store",
            }
          );
          const json = await res.json();
          if (!res.ok) {
            throw new Error(json?.message || "Could not verify Stripe payment.");
          }

          if (!cancelled) {
            setBanner({
              type: "success",
              message: `Thank you! Your Stripe contribution (Ref: ${
                json?.data?.transactionId || sessionId
              }) has been recorded.`,
            });
            await fetchFundings();
            router.replace("/funding", { scroll: false });
          }
        } catch (err) {
          if (!cancelled) {
            setBanner({
              type: "failed",
              message:
                err instanceof Error
                  ? err.message
                  : "Could not verify Stripe payment.",
            });
            router.replace("/funding", { scroll: false });
          }
        }
        return;
      }

      if (status === "success") {
        if (!cancelled) {
          setBanner({
            type: "success",
            message: `Thank you! Your SSLCommerz contribution${
              tranId ? ` (Ref: ${tranId})` : ""
            } has been recorded.`,
          });
          await fetchFundings();
          router.replace("/funding", { scroll: false });
        }
      }
    }

    handleReturn();
    return () => {
      cancelled = true;
    };
  }, [searchParams, fetchFundings, router]);

  useEffect(() => {
    fetchFundings();
  }, [fetchFundings]);

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount < 10) {
      setModalError("Please enter an amount of at least 10 BDT.");
      return;
    }
    if (provider === "stripe" && numericAmount < 100) {
      setModalError("Minimum amount for Stripe Checkout is 100 BDT.");
      return;
    }

    setSubmitting(true);

    try {
      const token = await getJwtToken();
      if (!token) throw new Error("Session expired. Please sign in again.");

      const res = await fetch(`${API_BASE}/api/fundings/create-payment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount: numericAmount, provider }),
      });

      const json = await res.json();
      if (!res.ok || !json?.url) {
        throw new Error(json?.message || "Failed to start payment session.");
      }

      window.location.href = json.url;
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Payment initiation failed."
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
            Community Support
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-slate-900">
            Funding &amp; Contributions
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Help keep VitalDrop running and support urgent blood donation
            outreach across Bangladesh.
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            className={cn(
              "inline-flex h-10 items-center justify-center rounded-md bg-[#B91C1C] px-5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#991B1B]"
            )}
          >
            <HeartHandshake className="mr-2 h-4 w-4" />
            Give Fund
          </DialogTrigger>

          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-heading text-xl">
                Support VitalDrop
              </DialogTitle>
              <DialogDescription>
                Choose your contribution amount and preferred payment gateway.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleCreatePayment} className="space-y-5">
              {/* Quick Amount Pills */}
              <div className="space-y-2">
                <Label htmlFor="funding-amount">Amount (BDT)</Label>
                <div className="grid grid-cols-4 gap-2">
                  {PRESET_AMOUNTS.map((preset) => (
                    <Button
                      key={preset}
                      type="button"
                      variant={
                        Number(amount) === preset ? "default" : "outline"
                      }
                      size="sm"
                      onClick={() => setAmount(String(preset))}
                      className={
                        Number(amount) === preset
                          ? "bg-[#B91C1C] text-white hover:bg-[#991B1B]"
                          : ""
                      }
                    >
                      ৳{preset.toLocaleString()}
                    </Button>
                  ))}
                </div>
                <Input
                  id="funding-amount"
                  type="number"
                  min={provider === "stripe" ? 100 : 10}
                  step="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter custom amount"
                />
              </div>

              {/* Gateway Selector */}
              <div className="space-y-2">
                <Label>Select Payment Gateway</Label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setProvider("sslcommerz")}
                    className={cn(
                      "flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors",
                      provider === "sslcommerz"
                        ? "border-[#B91C1C] bg-red-50/70"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    )}
                  >
                    <Landmark className="h-5 w-5 text-[#B91C1C]" />
                    <span className="mt-2 text-sm font-semibold text-slate-900">
                      SSLCommerz
                    </span>
                    <span className="mt-0.5 text-xs text-slate-500">
                      bKash, Nagad, Cards, Banks
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setProvider("stripe")}
                    className={cn(
                      "flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors",
                      provider === "stripe"
                        ? "border-[#B91C1C] bg-red-50/70"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    )}
                  >
                    <CreditCard className="h-5 w-5 text-blue-700" />
                    <span className="mt-2 text-sm font-semibold text-slate-900">
                      Stripe
                    </span>
                    <span className="mt-0.5 text-xs text-slate-500">
                      International Cards (min ৳100)
                    </span>
                  </button>
                </div>
              </div>

              {modalError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {modalError}
                </div>
              )}

              <DialogFooter>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#B91C1C] text-white hover:bg-[#991B1B]"
                >
                  {submitting
                    ? "Redirecting to checkout..."
                    : `Proceed with ${
                        provider === "sslcommerz" ? "SSLCommerz" : "Stripe"
                      }`}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Return Status Banner */}
      {banner && (
        <div
          className={cn(
            "flex items-center gap-3 rounded-xl border px-4 py-3 text-sm",
            banner.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : banner.type === "canceled"
              ? "border-amber-200 bg-amber-50 text-amber-800"
              : "border-red-200 bg-red-50 text-red-700"
          )}
        >
          {banner.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0" />
          )}
          <span>{banner.message}</span>
        </div>
      )}

      {/* Total Funding Card */}
      <Card className="border-red-100 bg-[#FEF2F2] shadow-sm">
        <CardContent className="flex items-center justify-between p-6">
          <div>
            <p className="text-sm font-medium text-slate-600">
              Total Funds Raised
            </p>
            <p className="mt-1 font-heading text-3xl font-bold text-slate-900">
              ৳
              {totalAmount.toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2,
              })}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Across {total} verified contribution{total === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#B91C1C] shadow-sm">
            <HandCoins className="h-6 w-6" />
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Funding History Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70">
              <TableHead>Donor Name</TableHead>
              <TableHead>Gateway</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-10 text-center text-sm text-slate-500"
                >
                  Loading funding history...
                </TableCell>
              </TableRow>
            ) : fundings.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-10 text-center text-sm text-slate-500"
                >
                  No contributions yet. Be the first to support VitalDrop!
                </TableCell>
              </TableRow>
            ) : (
              fundings.map((item) => (
                <TableRow key={item._id || item.transactionId}>
                  <TableCell className="font-medium text-slate-900">
                    {item.donorName || "Supporter"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={cn(
                        "uppercase",
                        item.provider === "stripe"
                          ? "border-blue-200 bg-blue-50 text-blue-700"
                          : "border-red-200 bg-red-50 text-[#B91C1C]"
                      )}
                    >
                      {item.provider}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-semibold text-emerald-700">
                    ৳
                    {Number(item.amount).toLocaleString(undefined, {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 2,
                    })}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {new Date(item.createdAt).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <p className="text-sm text-slate-600">
            Page <span className="font-semibold text-slate-900">{page}</span> of{" "}
            <span className="font-semibold text-slate-900">{totalPages}</span>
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
  );
}

export default function FundingPage() {
  return (
    <PublicShell>
      <AuthGuard>
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-slate-500">
              Loading funding page...
            </div>
          }
        >
          <FundingPageInner />
        </Suspense>
      </AuthGuard>
    </PublicShell>
  );
}