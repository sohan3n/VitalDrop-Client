import type { ReactNode } from "react";

import { Footer } from "@/components/shared/Footer";
import { Navbar } from "@/components/shared/Navbar";

interface PublicShellProps {
  children: ReactNode;
}

/**
 * Public page chrome: sticky Navbar + flexible main + Footer.
 *
 * Used by every public route (home, donation requests, search, funding, …).
 * `/dashboard/*` intentionally does NOT use this shell — it has its own
 * AuthGuard-protected layout with no top navbar.
 */
export function PublicShell({ children }: PublicShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
