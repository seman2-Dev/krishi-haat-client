"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { AccountRole, dashboardPath, useAuth } from "../lib/auth-context";

const roleLabels: Record<AccountRole, string> = { user: "Buyer", operator: "Operator", admin: "Admin" };

const navigation: Record<AccountRole, { href: string; label: string }[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview" },
    { href: "/dashboard/user/orders", label: "My orders" },
    { href: "/dashboard/user/payments", label: "Payments" },
    { href: "/dashboard/profile", label: "Profile" },
  ],
  operator: [
    { href: "/dashboard/operator", label: "Overview" },
    { href: "/dashboard/operator/add-batch", label: "Add a batch" },
    { href: "/dashboard/operator/my-batches", label: "My batches" },
    { href: "/dashboard/profile", label: "Profile" },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview" },
    { href: "/dashboard/admin/crops", label: "Crops" },
    { href: "/dashboard/admin/users", label: "Users" },
    { href: "/dashboard/admin/batches", label: "Batches" },
    { href: "/dashboard/admin/transactions", label: "Transactions" },
    { href: "/dashboard/profile", label: "Profile" },
  ],
};

export function DashboardFrame({ role, children }: { role: AccountRole; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { account, status, error } = useAuth();

  useEffect(() => {
    if (status === "signed-out") router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    if (status === "signed-in" && account && account.role !== role) router.replace(dashboardPath(account.role));
  }, [account, pathname, role, router, status]);

  if (status === "error") return <>
    <main id="main" className="dashboard-status wrap" role="alert">Unable to verify your session: {error}</main>
    <div hidden aria-hidden="true">{children}</div>
  </>;
  if (status !== "signed-in" || !account || account.role !== role) {
    return <>
      <main id="main" className="dashboard-status wrap" aria-live="polite"><span className="market-loading"/>Checking your account…</main>
      <div hidden aria-hidden="true">{children}</div>
    </>;
  }

  return <main id="main" className="dashboard-app">
    <aside className="dashboard-sidebar">
      <Link className="dashboard-sidebar-brand" href="/">Krishi<span>Haat</span><small>FIELD JOURNAL</small></Link>
      <p className="eyebrow">YOUR {roleLabels[role].toUpperCase()} SPACE</p>
      <nav aria-label="Dashboard navigation">{navigation[role].map((item) => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link>)}</nav>
      <Link className="dashboard-home-link" href="/">← Back to the market</Link>
    </aside>
    <section className="dashboard-main">
      <header className="dashboard-topbar"><div><span className="eyebrow">KRISHIHAAT / {roleLabels[role].toUpperCase()}</span><h1>Welcome, {account.name}</h1></div><div className="dashboard-user"><span className="role-badge">{roleLabels[role]}</span>{account.image ? <span className="header-account-avatar">{account.name.slice(0, 1)}</span> : null}<span>{account.email}</span></div></header>
      <div className="dashboard-content">{children}</div>
    </section>
  </main>;
}
