import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DashboardSection } from "../../../components/dashboard/dashboard-section";
import type { AccountRole } from "../../../lib/auth-context";

const roles: readonly AccountRole[] = ["user", "operator", "admin"];

export default function DashboardSectionPage({ params }: { params: Promise<{ role: string; section: string[] }> }) {
  return (
    <Suspense fallback={<div className="dashboard-panel" role="status" aria-live="polite">Loading dashboard section…</div>}>
      <DashboardSectionContent params={params} />
    </Suspense>
  );
}

async function DashboardSectionContent({ params }: { params: Promise<{ role: string; section: string[] }> }) {
  const { role, section } = await params;
  if (!(roles as readonly string[]).includes(role)) notFound();
  return <DashboardSection role={role as AccountRole} section={section}/>;
}
