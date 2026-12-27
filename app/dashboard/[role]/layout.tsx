import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DashboardFrame } from "../../components/dashboard-frame";
import type { AccountRole } from "../../lib/auth-context";

const roles: readonly AccountRole[] = ["user", "operator", "admin"];

export default function RoleDashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ role: string }>;
}) {
  return (
    <Suspense fallback={<main id="main" className="dashboard-status wrap" aria-live="polite"><span className="market-loading"/>Loading your dashboard…</main>}>
      <RoleDashboardFrame params={params}>{children}</RoleDashboardFrame>
    </Suspense>
  );
}

async function RoleDashboardFrame({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ role: string }>;
}) {
  const { role } = await params;
  if (!(roles as readonly string[]).includes(role)) notFound();
  return <DashboardFrame role={role as AccountRole}>{children}</DashboardFrame>;
}
