import { notFound } from "next/navigation";
import { DashboardSection } from "../../../components/dashboard/dashboard-section";
import type { AccountRole } from "../../../lib/auth-context";

const roles: readonly AccountRole[] = ["user", "operator", "admin"];

export default async function DashboardSectionPage({ params }: { params: Promise<{ role: string; section: string[] }> }) {
  const { role, section } = await params;
  if (!(roles as readonly string[]).includes(role)) notFound();
  return <DashboardSection role={role as AccountRole} section={section}/>;
}
