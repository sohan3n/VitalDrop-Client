import type { ReactNode } from "react";
import { CheckCircle2, ShieldCheck, Timer, MapPinned } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  /** Cross-link rendered under the card (sign in / sign up). */
  footer?: ReactNode;
}

const HIGHLIGHTS = [
  { icon: MapPinned, text: "Donor search across all 64 districts of Bangladesh" },
  { icon: Timer, text: "Live availability with last-donation tracking" },
  { icon: ShieldCheck, text: "Email + password auth — no data leaves your control" },
];

/**
 * Shared VitalDrop auth shell: crimson brand panel on desktop,
 * centered white card on every screen size.
 */
export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-[#B91C1C] px-12 py-12 lg:flex lg:flex-col lg:justify-between">
        <span
          aria-hidden
          className="absolute -top-28 -right-24 size-72 rounded-full bg-white/10"
        />
        <span
          aria-hidden
          className="absolute -bottom-32 -left-24 size-80 rounded-full bg-[#FEF2F2]/15"
        />

        <div className="relative z-10">
          <BrandLogo variant="light" />
        </div>

        <div className="relative z-10 max-w-md">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#FECACA] uppercase">
            Blood donation, simplified
          </p>
          <h2 className="mt-3 font-heading text-[2rem] leading-[1.15] font-extrabold text-white">
            Every drop counts.
            <br />
            Every donor matters.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/80">
            Join VitalDrop to make your blood group, district and availability
            instantly searchable by people who need it the most.
          </p>

          <ul className="mt-8 space-y-3.5">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-sm text-white/90">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <Icon className="size-3 text-[#FECACA]" aria-hidden />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 flex items-center gap-2 text-xs text-white/70">
          <CheckCircle2 className="size-3.5 text-[#FECACA]" aria-hidden />
          Verified profiles · Rapid response · Real impact
        </p>
      </aside>

      <main className="flex min-h-screen flex-col justify-center px-4 py-10 sm:px-8">
        <div className="mx-auto w-full max-w-lg">
          <div className="mb-6 flex justify-center lg:justify-start">
            <BrandLogo />
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_20px_45px_-30px_rgba(15,23,42,0.5)] sm:p-8">
            <h1 className="font-heading text-2xl font-extrabold text-[#0F172A]">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-[#64748B]">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>

          {footer && (
            <p className="mt-5 text-center text-sm text-[#64748B]">{footer}</p>
          )}
        </div>
      </main>
    </div>
  );
}
