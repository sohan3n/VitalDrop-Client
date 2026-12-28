import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Droplet, Search } from "lucide-react";

import { BrandLogo } from "@/components/shared/BrandLogo";

export const metadata: Metadata = {
  title: "Page Not Found — VitalDrop",
  description: "The page you are looking for does not exist on VitalDrop.",
};

/** Branded VitalDrop 404 (root `not-found.tsx` also covers unmatched URLs). */
export default function NotFound() {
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
            <Droplet
              className="size-8 text-[#B91C1C]"
              fill="currentColor"
              fillOpacity={0.15}
              aria-hidden
            />
          </span>

          <p className="mt-5 font-heading text-6xl leading-none font-extrabold text-[#B91C1C]">
            404
          </p>
          <h1 className="mt-3 font-heading text-2xl font-extrabold text-[#0F172A]">
            This page doesn&apos;t exist
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
            The link may be broken or the page has been moved. Let&apos;s get
            you back to saving lives.
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#991B1B] focus-visible:ring-3 focus-visible:ring-[#B91C1C]/30 focus-visible:outline-none sm:w-auto"
            >
              <ArrowRight className="size-4" aria-hidden />
              Go to Home
            </Link>
            <Link
              href="/donation-requests"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-5 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#B91C1C] hover:text-[#B91C1C] focus-visible:ring-3 focus-visible:ring-[#B91C1C]/25 focus-visible:outline-none sm:w-auto"
            >
              <Search className="size-4" aria-hidden />
              Browse Donation Requests
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E2E8F0] py-5 text-center text-xs text-[#94A3B8]">
        © 2026 VitalDrop. All rights reserved.
      </footer>
    </div>
  );
}
