"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Droplets, HandCoins, RefreshCw, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

type Granularity = "daily" | "weekly" | "monthly";

interface ChartPoint {
  label: string;
  count: number;
}

/** Exact shape of `GET /api/dashboard/stats` (vitaldrop-server stats.route.ts). */
interface DashboardStatsResponse {
  success: boolean;
  data: {
    totalUsers: number;
    totalFunding: number;
    totalRequests: number;
    charts: {
      daily: ChartPoint[];
      weekly: ChartPoint[];
      monthly: ChartPoint[];
    };
  };
}

interface StatsSnapshot {
  totalUsers: number;
  totalFunding: number;
  totalRequests: number;
  charts: Record<Granularity, ChartPoint[]>;
}

/** Normalizes chart buckets to `{ label, count }`, falling back to `[]`. */
function normalizePoints(raw?: Array<{ label?: string; count?: number }>): ChartPoint[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((point) => ({
    label: String(point?.label ?? "—"),
    count: Number(point?.count ?? 0),
  }));
}

export function AdminStatsSection() {
  const [stats, setStats] = useState<StatsSnapshot | null>(null);
  const [granularity, setGranularity] = useState<Granularity>("daily");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // Unmount cancellation guard: never set state after leaving the page.
    let active = true;

    async function loadStats() {
      setLoading(true);
      setError(null);

      try {
        const res = await apiFetch<DashboardStatsResponse>(
          "/api/dashboard/stats",
          { auth: true }
        );
        if (!active) return;

        const charts = res.data?.charts;
        setStats({
          totalUsers: Number(res.data?.totalUsers ?? 0),
          totalFunding: Number(res.data?.totalFunding ?? 0),
          totalRequests: Number(res.data?.totalRequests ?? 0),
          charts: {
            daily: normalizePoints(charts?.daily),
            weekly: normalizePoints(charts?.weekly),
            monthly: normalizePoints(charts?.monthly),
          },
        });
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Could not load statistics."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadStats();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const chartData = useMemo(
    () => (stats ? stats.charts[granularity] : []),
    [stats, granularity]
  );

  const kpis = [
    {
      title: "Total Users / Donors",
      value: stats ? stats.totalUsers.toLocaleString() : "—",
      icon: Users,
      accent: "bg-red-50 text-[#B91C1C]",
    },
    {
      // Currency: the repo has no Stripe/USD config anywhere; the only
      // currency convention present is BDT (`৳`) for this Bangladesh-focused
      // product (districts/upazilas), so funding renders as `৳`.
      title: "Total Funding",
      value: stats
        ? `৳${stats.totalFunding.toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
          })}`
        : "—",
      icon: HandCoins,
      accent: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Total Donation Requests",
      value: stats ? stats.totalRequests.toLocaleString() : "—",
      icon: Droplets,
      accent: "bg-blue-50 text-blue-700",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Inline error alert with Retry */}
      {error && (
        <div className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <p>{error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setReloadKey((key) => key + 1)}
            className="w-fit border-red-200 bg-white text-[#B91C1C] hover:bg-red-100"
          >
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      )}

      {/* 3 KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="border-slate-200 bg-white shadow-sm">
              <CardContent className="flex items-center justify-between p-6">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-500">
                    {item.title}
                  </p>
                  <p className="mt-2 truncate font-heading text-3xl font-bold text-[#0F172A]">
                    {loading && !stats ? "—" : item.value}
                  </p>
                </div>
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.accent}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Donation Requests Trend Chart */}
      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="font-heading text-lg font-semibold text-[#0F172A]">
              Blood Donation Requests
            </CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Switch between daily, weekly, and monthly request volume.
            </p>
          </div>

          {/* Granularity toggle */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            {(["daily", "weekly", "monthly"] as Granularity[]).map((mode) => (
              <Button
                key={mode}
                type="button"
                variant={granularity === mode ? "default" : "ghost"}
                size="sm"
                onClick={() => setGranularity(mode)}
                className={
                  granularity === mode
                    ? "bg-[#B91C1C] text-white hover:bg-[#991B1B]"
                    : "text-slate-600 hover:text-slate-900"
                }
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </Button>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          {loading && !stats ? (
            <div className="flex h-[320px] items-center justify-center text-sm text-slate-500">
              Loading chart data...
            </div>
          ) : chartData.length === 0 ? (
            <div className="flex h-[320px] items-center justify-center text-sm text-slate-500">
              No {granularity} request data available yet.
            </div>
          ) : (
            <div className="h-[320px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#475569", fontSize: 12 }}
                    axisLine={{ stroke: "#CBD5E1" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#475569", fontSize: 12 }}
                    axisLine={{ stroke: "#CBD5E1" }}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #E2E8F0",
                      backgroundColor: "#FFFFFF",
                      fontSize: "13px",
                    }}
                  />
                  <Bar
                    dataKey="count"
                    name="Requests"
                    fill="#B91C1C"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={48}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
