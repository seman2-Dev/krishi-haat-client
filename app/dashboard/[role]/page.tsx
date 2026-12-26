import { notFound } from "next/navigation";
import { DashboardOverview } from "../../components/dashboard-overview";
import type { AccountRole } from "../../lib/auth-context";

const roles: readonly AccountRole[] = ["user", "operator", "admin"];

export default async function OverviewPage({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  if (!(roles as readonly string[]).includes(role)) notFound();
  return <DashboardOverview role={role as AccountRole}/>;
}
