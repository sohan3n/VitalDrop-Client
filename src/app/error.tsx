"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCcw } from "lucide-react";

import { BrandLogo } from "@/components/shared/BrandLogo";
import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error: Error & { digest?: string };
  /** Next.js 16 `retry` re-fetches and re-renders the failed segment. */
  retry: () => void;
}

/**
 * Root client error boundary: friendly fallback for unexpected runtime
 * errors with a "Try again" recovery action (never a bare white screen).
 */
export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error("VitalDrop render error:", error);
  }, [error]);

  const isDev = process.env.NODE_ENV === "development";
  const detail =
    error instanceof Error && error.message ? error.message : null;
  const digest = error?.digest;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center px-4 sm:px-6">
          <BrandLogo />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-[0_20px_45px_-30px_rgba(15,23,42,0.5)] sm:p-10">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#FEF2F2]">
            <AlertTriangle className="size-8 text-[#B91C1C]" aria-hidden />
          </span>

          <h1 className="mt-5 font-heading text-2xl font-extrabold text-[#0F172A]">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
            An unexpected error interrupted this page. Your data is safe —
            try again, or head back home.
          </p>

          {isDev && detail && (
            <p className="mt-4 rounded-lg bg-[#FEF2F2] p-3 text-left font-mono text-xs break-words text-[#991B1B]">
              {detail}
              {digest ? ` (digest: ${digest})` : ""}
            </p>
          )}

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              onClick={() => retry()}
              className="h-11 gap-2 bg-[#B91C1C] px-5 font-semibold text-white hover:bg-[#991B1B] focus-visible:ring-3 focus-visible:ring-[#B91C1C]/30"
            >
              <RefreshCcw className="size-4" aria-hidden />
              Try again
            </Button>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-5 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#B91C1C] hover:text-[#B91C1C] focus-visible:ring-3 focus-visible:ring-[#B91C1C]/25 focus-visible:outline-none"
            >
              <Home className="size-4" aria-hidden />
              Go to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
