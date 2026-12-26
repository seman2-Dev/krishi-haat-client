"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { dashboardPath, type AccountRole, useAuth } from "../../lib/auth-context";
import { AdminBatchesPage, AdminCropsPage, AdminTransactionsPage, AdminUsersPage } from "./admin-pages";
import { BuyerOrdersPage, BuyerPaymentsPage } from "./buyer-pages";
import { AddBatchPage, OperatorBatchOrdersPage, OperatorBatchesPage } from "./operator-pages";

export function DashboardSection({ role, section }: { role: AccountRole; section: string[] }) {
  const { account } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (role === "user" && section[0] === "orders") return;
    if (role === "user" && section[0] === "payments") return;
    if (role === "operator" && section[0] === "add-batch") return;
    if (role === "operator" && section[0] === "my-batches" && section.length <= 2) return;
    if (role === "admin" && ["crops", "users", "batches", "transactions"].includes(section[0])) return;
    router.replace(dashboardPath(role));
  }, [role, router, section]);

  if (role === "user" && section[0] === "orders" && section.length === 1) return <BuyerOrdersPage/>;
  if (role === "user" && section[0] === "payments" && section.length === 1) return <BuyerPaymentsPage/>;
  if (role === "operator" && section[0] === "add-batch" && section.length === 1) return <AddBatchPage/>;
  if (role === "operator" && section[0] === "my-batches" && section.length === 1) return <OperatorBatchesPage/>;
  if (role === "operator" && section[0] === "my-batches" && section.length === 2) return <OperatorBatchOrdersPage batchId={section[1]}/>;
  if (role === "admin" && section[0] === "crops" && section.length === 1) return <AdminCropsPage/>;
  if (role === "admin" && section[0] === "users" && section.length === 1) return <AdminUsersPage/>;
  if (role === "admin" && section[0] === "batches" && section.length === 1) return <AdminBatchesPage/>;
  if (role === "admin" && section[0] === "transactions" && section.length === 1) return <AdminTransactionsPage/>;
  if (!account || account.role !== role) return <p role="status">Opening your dashboard…</p>;
  return <p>That dashboard section is not available.</p>;
}
