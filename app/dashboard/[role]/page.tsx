import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DashboardOverview } from "../../components/dashboard-overview";
import type { AccountRole } from "../../lib/auth-context";

const roles: readonly AccountRole[] = ["user", "operator", "admin"];

export default function OverviewPage({ params }: { params: Promise<{ role: string }> }) {
  return (
    <Suspense fallback={<div className="dashboard-panel" role="status" aria-live="polite">Loading your dashboard…</div>}>
      <OverviewContent params={params} />
    </Suspense>
  );
}

async function OverviewContent({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  if (!(roles as readonly string[]).includes(role)) notFound();
  return <DashboardOverview role={role as AccountRole}/>;
}
