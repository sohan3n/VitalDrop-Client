"use client";

import AuthGuard from "@/components/auth/AuthGuard";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex min-h-screen w-full bg-[#F8FAFC]">
        <DashboardSidebar />
        <main className="min-w-0 flex-1 px-4 pb-10 pt-16 sm:px-6 lg:px-8 lg:pt-8">
          {children}
        </main>
      </div>
    </AuthGuard>
  );
}