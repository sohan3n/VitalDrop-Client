import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

import { BrandLogo } from "@/components/shared/BrandLogo";

const QUICK_LINKS: { href: string; label: string }[] = [
  { href: "/", label: "Home" },
  { href: "/donation-requests", label: "Donation Requests" },
  { href: "/search", label: "Search Donors" },
  { href: "/funding", label: "Funding" },
  { href: "/register", label: "Join as a Donor" },
  { href: "/login", label: "Login" },
];

const CONTACTS = [
  { icon: Phone, label: "+880 1700-000000", href: "tel:+8801700000000" },
  { icon: Mail, label: "support@vitaldrop.org", href: "mailto:support@vitaldrop.org" },
  { icon: MapPin, label: "Dhaka, Bangladesh", href: null },
  { icon: Clock, label: "Sat – Thu · 9:00 AM – 10:00 PM (GMT+6)", href: null },
];

/** The modern X logo (never the legacy Twitter bird). */
function XLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={className}
      fill="currentColor"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

/** Inline brand glyphs (lucide-react 1.x no longer ships brand icons). */
function BrandGlyph({ path, className }: { path: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={className}
      fill="currentColor"
    >
      <path d={path} />
    </svg>
  );
}

const FACEBOOK_PATH =
  "M24 12.073c0-6.627-5.373-12-12-12S0 5.446 0 12.073C0 18.1 4.388 23.092 10.125 24v-8.437H7.078v-3.49h3.047V9.412c0-3.017 1.792-4.688 4.533-4.688 1.312 0 2.686.235 2.686.235v2.977H15.8c-1.491 0-1.956.931-1.956 1.887v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.092 24 18.1 24 12.073z";
const YOUTUBE_PATH =
  "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z";
const LINKEDIN_PATH =
  "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z";

const SOCIALS = [
  { href: "https://x.com", label: "VitalDrop on X", render: (c: string) => <XLogo className={c} /> },
  {
    href: "https://facebook.com",
    label: "VitalDrop on Facebook",
    render: (c: string) => <BrandGlyph path={FACEBOOK_PATH} className={c} />,
  },
  {
    href: "https://youtube.com",
    label: "VitalDrop on YouTube",
    render: (c: string) => <BrandGlyph path={YOUTUBE_PATH} className={c} />,
  },
  {
    href: "https://linkedin.com",
    label: "VitalDrop on LinkedIn",
    render: (c: string) => <BrandGlyph path={LINKEDIN_PATH} className={c} />,
  },
];

function ColumnHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-heading text-sm font-bold tracking-wide text-white uppercase">
      {children}
    </h3>
  );
}

/**
 * Deep-slate public footer — brand mission, quick links, contact details
 * and socials (X-first). Rendered by `PublicShell` on non-dashboard pages.
 */
export function Footer() {
  return (
    <footer className="bg-[#0F172A] text-[#CBD5E1]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Brand + mission */}
          <div className="sm:col-span-2 lg:col-span-1">
            <BrandLogo variant="light" href="/" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#94A3B8]">
              VitalDrop connects voluntary blood donors with people in urgent
              need across Bangladesh — fast, verified and always free.
            </p>
            <p className="mt-3 text-xs font-semibold tracking-wide text-[#FECACA] uppercase">
              Every drop counts. Every donor matters.
            </p>
          </div>

          {/* Quick links */}
          <nav aria-label="Footer quick links">
            <ColumnHeading>Quick Links</ColumnHeading>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#94A3B8] transition-colors outline-none hover:text-white focus-visible:text-white focus-visible:ring-3 focus-visible:ring-[#B91C1C]/40"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <ColumnHeading>Contact</ColumnHeading>
            <ul className="mt-4 space-y-3">
              {CONTACTS.map(({ icon: Icon, label, href }) => {
                const content = (
                  <span className="flex items-start gap-2.5 text-sm text-[#94A3B8]">
                    <Icon className="mt-0.5 size-4 shrink-0 text-[#FECACA]" aria-hidden />
                    <span className="transition-colors group-hover:text-white">{label}</span>
                  </span>
                );

                return (
                  <li key={label}>
                    {href ? (
                      <a
                        href={href}
                        className="group rounded-md outline-none focus-visible:ring-3 focus-visible:ring-[#B91C1C]/40"
                      >
                        {content}
                      </a>
                    ) : (
                      content
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Socials */}
          <div>
            <ColumnHeading>Follow Us</ColumnHeading>
            <p className="mt-4 text-sm text-[#94A3B8]">
              Awareness drives, blood camp updates and emergency appeals.
            </p>
            <div className="mt-4 flex items-center gap-3">
              {SOCIALS.map(({ href, label, render }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-10 items-center justify-center rounded-lg border border-[#1E293B] bg-[#0B1220] text-[#94A3B8] transition-colors outline-none hover:border-[#B91C1C] hover:text-white focus-visible:ring-3 focus-visible:ring-[#B91C1C]/40"
                >
                  {render("size-4")}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#1E293B]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-center text-xs text-[#64748B] sm:flex-row sm:px-6 sm:text-left">
          <p>© 2026 VitalDrop. All rights reserved.</p>
          <p>
            Built for{" "}
            <span className="text-[#94A3B8]">Programming Hero · Assignment 10</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
