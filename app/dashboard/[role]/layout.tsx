import { notFound } from "next/navigation";
import { DashboardFrame } from "../../components/dashboard-frame";
import type { AccountRole } from "../../lib/auth-context";

const roles: readonly AccountRole[] = ["user", "operator", "admin"];

export default async function RoleDashboardLayout({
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
