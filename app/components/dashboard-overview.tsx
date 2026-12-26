"use client";

import Link from "next/link";
import { AccountRole, useAuth } from "../lib/auth-context";
import { useApiResource } from "../lib/use-api-resource";

type StatsResponse = {
  stats?: Record<string, unknown>;
  chart?: { data?: { category: string; revenue: number; orders: number }[] };
  isVerified?: boolean;
};

const field = (source: unknown, key: string): unknown => {
  if (!source || typeof source !== "object") return undefined;
  return (source as Record<string, unknown>)[key];
};

const numeric = (value: unknown) => typeof value === "number" && Number.isFinite(value) ? value : 0;
const money = (value: unknown) => `৳${numeric(value).toLocaleString("en-BD")}`;

export function DashboardOverview({ role }: { role: AccountRole }) {
  const { account } = useAuth();
  const { data, loading, error } = useApiResource<StatsResponse>(`/api/${role}/stats`);
  if (loading) return <p role="status">Loading your overview…</p>;
  if (error) return <p className="form-feedback" role="alert">Could not load dashboard statistics: {error}</p>;
  const stats = data?.stats ?? {};

  if (role === "user") {
    return <section className="dashboard-panelset">
      <div className="dashboard-stat-grid"><Stat label="Total orders" value={numeric(stats.totalOrders)}/><Stat label="Active orders" value={numeric(stats.activeOrders)}/><Stat label="Kg purchased" value={numeric(stats.totalKg)}/><Stat label="Total spent" value={money(stats.totalSpent)}/></div>
      <div className="dashboard-panel"><h2>Keep your harvest close</h2><p>Follow order updates and check payment records as your harvest moves through the season.</p><Link className="button button-dark" href="/dashboard/user/orders">View my orders ↗</Link></div>
    </section>;
  }

  if (role === "operator") {
    const verified = data?.isVerified ?? account?.isVerified ?? false;
    return <section className="dashboard-panelset">
      {!verified && <div className="verification-banner" role="status"><b>Your account is waiting for admin verification.</b><span>You can create batches after you are verified.</span></div>}
      <div className="dashboard-stat-grid"><Stat label="Total batches" value={numeric(stats.totalBatches)}/><Stat label="Open batches" value={numeric(stats.openBatches)}/><Stat label="Kg sold" value={numeric(stats.totalKgSold)}/><Stat label="Valid payment revenue" value={money(stats.totalRevenue)}/></div>
      <div className="dashboard-panel"><h2>Grower tools</h2><p>Manage your harvest listings and fulfil orders as they are paid.</p><Link className="button button-dark" href="/dashboard/operator/my-batches">Manage my batches ↗</Link></div>
    </section>;
  }

  const accounts = field(stats, "accounts");
  const categories = data?.chart?.data ?? [];
  const largestRevenue = Math.max(1, ...categories.map((item) => numeric(item.revenue)));
  return <section className="dashboard-panelset">
    <div className="dashboard-stat-grid"><Stat label="Registered accounts" value={numeric(field(accounts, "total"))}/><Stat label="Operators" value={numeric(field(accounts, "operator"))}/><Stat label="Awaiting verification" value={numeric(field(accounts, "operatorsPendingVerification"))}/><Stat label="Total batches" value={numeric(stats.totalBatches)}/><Stat label="Valid payment revenue" value={money(stats.totalRevenue)}/></div>
    <div className="dashboard-panel"><div className="dashboard-panel-heading"><h2>Revenue by crop category</h2><span>VALID PAYMENTS / BDT</span></div>
      {categories.length ? <div className="revenue-chart" role="img" aria-label="Bar chart showing valid payment revenue by crop category">{categories.map((item) => <div className="revenue-chart-row" key={item.category}><span>{item.category}</span><div><i style={{ width: `${Math.max(2, numeric(item.revenue) / largestRevenue * 100)}%` }}/></div><b>{money(item.revenue)}</b></div>)}</div> : <p>No paid transactions are available for charting yet.</p>}
    </div>
  </section>;
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return <article className="dashboard-stat"><span>{label}</span><strong>{value}</strong></article>;
}
