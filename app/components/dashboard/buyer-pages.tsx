"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { apiFetch, errorMessage } from "../../lib/api";
import { useAuth } from "../../lib/auth-context";
import { useApiResource } from "../../lib/use-api-resource";
import { DashboardTitle, formatAmount, formatTimestamp, NoticeBox, type Notice } from "./shared";

type BuyerOrder = {
  id: string; batchId: string; batchTitle: string; image: string; farmName: string; quantityKg: number; totalAmount: number;
  harvestDate: string; status: string; paymentStatus: string; tranId: string;
};
type BuyerOrdersResponse = { orders?: BuyerOrder[]; total?: number };
type BuyerPayment = {
  id: string; cropName: string; batchTitle?: string; amount: number; tranId: string; cardType: string | null; status: string; createdAt: string;
};

const orderStatuses = ["confirmed", "dispatched", "delivered", "cancelled", "failed", "pending"];

export function BuyerOrdersPage() {
  const { token } = useAuth();
  const [filter, setFilter] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const query = filter ? `?status=${encodeURIComponent(filter)}&limit=50` : "?limit=50";
  const { data, loading, error, reload } = useApiResource<BuyerOrdersResponse>(`/api/orders/my${query}`);

  async function retryPayment(order: BuyerOrder) {
    if (!token) return;
    try {
      const result = await apiFetch<{ gatewayUrl: string }>(`/api/orders/${encodeURIComponent(order.id)}/retry-payment`, { method: "POST" }, token);
      if (!result.gatewayUrl || !/^https:\/\//i.test(result.gatewayUrl)) throw new Error("The server did not return a valid checkout URL.");
      window.location.assign(result.gatewayUrl);
    } catch (cause) {
      setNotice({ message: errorMessage(cause), error: true });
    }
  }

  return <section>
    <DashboardTitle eyebrow="YOUR ORDERS" title="Follow your harvests"><label className="dashboard-filter">Status <select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="">All statuses</option>{orderStatuses.filter((status) => status !== "pending").map((status) => <option key={status} value={status}>{status}</option>)}</select></label></DashboardTitle>
    <NoticeBox notice={notice}/>
    {loading && <p role="status">Loading your orders…</p>}
    {error && <p className="form-feedback" role="alert">{error}</p>}
    {!loading && !error && !(data?.orders?.length) && <div className="dashboard-empty-state"><h3>No orders found</h3><p>When you reserve a harvest, its progress will appear here.</p><Link className="button button-dark" href="/batches">Browse harvests ↗</Link></div>}
    {!!data?.orders?.length && <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Harvest</th><th>Grower</th><th>Kg</th><th>Total</th><th>Harvest date</th><th>Order</th><th>Payment</th><th></th></tr></thead><tbody>{data.orders.map((order) => <tr key={order.id}><td><span className="table-harvest">{order.image && <Image src={order.image} alt="" width={42} height={42} unoptimized/>}<span>{order.batchTitle}</span></span></td><td>{order.farmName}</td><td>{order.quantityKg}</td><td>{formatAmount(order.totalAmount)}</td><td>{formatTimestamp(order.harvestDate)}</td><td><span className={`status-badge status-${order.status}`}>{order.status}</span></td><td><span className={`status-badge payment-${order.paymentStatus}`}>{order.paymentStatus.replace("_", " ")}</span></td><td>{order.paymentStatus === "unpaid" && ["failed", "pending"].includes(order.status) && <button className="button button-outline button-small" onClick={() => void retryPayment(order)}>Retry payment</button>}</td></tr>)}</tbody></table></div>}
    <button className="button button-outline dashboard-refresh" type="button" onClick={reload}>Refresh orders</button>
  </section>;
}

export function BuyerPaymentsPage() {
  const { data, loading, error } = useApiResource<{ payments?: BuyerPayment[]; total?: number }>("/api/payments/my?limit=50");
  return <section>
    <DashboardTitle eyebrow="PAYMENT HISTORY" title="Your payment records"/>
    {loading && <p role="status">Loading payment history…</p>}
    {error && <p className="form-feedback" role="alert">{error}</p>}
    {!loading && !error && !(data?.payments?.length) && <div className="dashboard-empty-state"><h3>No payments yet</h3><p>Payment history appears here after you check out a harvest.</p></div>}
    {!!data?.payments?.length && <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Harvest / crop</th><th>Amount</th><th>Transaction</th><th>Method</th><th>Status</th><th>Date</th></tr></thead><tbody>{data.payments.map((payment) => <tr key={payment.id}><td>{payment.batchTitle ?? payment.cropName}</td><td>{formatAmount(payment.amount)}</td><td>{payment.tranId}</td><td>{payment.cardType || "—"}</td><td><span className={`status-badge payment-${payment.status.toLowerCase()}`}>{payment.status}</span></td><td>{formatTimestamp(payment.createdAt)}</td></tr>)}</tbody></table></div>}
  </section>;
}
