"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { apiFetch, errorMessage } from "../../lib/api";
import { useAuth } from "../../lib/auth-context";
import { DISTRICTS } from "../../lib/districts";
import type { Batch } from "../../lib/market";
import { useApiResource } from "../../lib/use-api-resource";
import { DashboardTitle, ConfirmAction, formatAmount, NoticeBox, type Notice } from "./shared";

type Crop = { id: string; name: string; category: string; isActive: boolean };
type CropResponse = { crops?: Crop[] };
type OperatorOrders = {
  summary?: { totalOrders: number; kgSold: number; kgLeft: number; revenue: number };
  orders?: { id: string; buyerName: string; buyerPhone: string; deliveryDistrict: string; deliveryAddress: string; quantityKg: number; totalAmount: number; status: string; paymentStatus: string }[];
  batch?: { title: string; totalKg: number; availableKg: number };
};

function dhakaToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export function AddBatchPage() {
  const { account, token } = useAuth();
  const { data: cropData, loading, error } = useApiResource<CropResponse>("/api/crops?limit=100");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);
  const crops = cropData?.crops ?? [];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || busy) return;
    if (!account?.isVerified) {
      setNotice({ message: "Your operator account must be verified before you can create a batch.", error: true });
      return;
    }
    const form = new FormData(event.currentTarget);
    const input = Object.fromEntries(form.entries());
    const payload = {
      cropId: String(input.cropId),
      title: String(input.title).trim(),
      description: String(input.description).trim(),
      image: String(input.image).trim(),
      district: String(input.district),
      harvestDate: String(input.harvestDate),
      totalKg: Number(input.totalKg),
      pricePerKg: Number(input.pricePerKg),
      minOrderKg: Number(input.minOrderKg),
      deliveryCharge: Number(input.deliveryCharge),
    };
    setBusy(true);
    setNotice(null);
    try {
      await apiFetch("/api/batches", { method: "POST", body: JSON.stringify(payload) }, token);
      setNotice({ message: "Your harvest batch was created." });
      event.currentTarget.reset();
    } catch (cause) {
      setNotice({ message: errorMessage(cause), error: true });
    } finally {
      setBusy(false);
    }
  }

  return <section>
    <DashboardTitle eyebrow="NEW LISTING" title="Add a harvest batch"><p>Share the season details so buyers know what is growing and when it will be ready.</p></DashboardTitle>
    {!account?.isVerified && <div className="verification-banner" role="status"><b>Your account is waiting for admin verification.</b><span>You can create batches after you are verified.</span></div>}
    <NoticeBox notice={notice}/>
    {error && <p className="form-feedback" role="alert">Could not load crops: {error}</p>}
    <form className="dashboard-form" onSubmit={submit}>
      <div className="operator-identity"><strong>Listing as {account?.name ?? "—"}</strong><span>{account?.farmName || "Farm / group not set"} · {account?.district || "District not set"}</span><small>{account?.email ?? ""}</small></div>
      <label>Crop<select name="cropId" required defaultValue="" disabled={loading || !account?.isVerified}><option value="" disabled>Select an active crop</option>{crops.map((crop) => <option key={crop.id} value={crop.id}>{crop.name} · {crop.category}</option>)}</select></label>
      <label>Batch title<input name="title" required minLength={5} maxLength={120} placeholder="Rajshahi Himsagar Mango, early harvest"/></label>
      <label>Description<textarea name="description" required minLength={20} maxLength={1500} placeholder="Tell buyers about the farm, quality and packing."/></label>
      <label>Image URL<input name="image" type="url" required pattern="https://.+" placeholder="https://…"/></label>
      <label>District<select name="district" required defaultValue=""><option value="" disabled>Select the growing district</option>{DISTRICTS.map((district) => <option key={district}>{district}</option>)}</select></label>
      <label>Expected harvest date<input name="harvestDate" type="date" min={dhakaToday()} required/></label>
      <label>Total kg<input name="totalKg" type="number" min="1" step="1" required/></label>
      <label>Price per kg (BDT)<input name="pricePerKg" type="number" min="0.01" step="0.01" required/></label>
      <label>Minimum order (kg)<input name="minOrderKg" type="number" min="1" step="1" required/></label>
      <label>Delivery charge (BDT)<input name="deliveryCharge" type="number" min="0.01" step="0.01" required/></label>
      <button className="button button-dark" type="submit" disabled={busy || loading || !account?.isVerified}>{busy ? "Saving…" : "Publish harvest"} ↗</button>
    </form>
  </section>;
}

export function OperatorBatchesPage() {
  const { token } = useAuth();
  const { data, loading, error, reload } = useApiResource<{ batches?: Batch[] }>("/api/operator/batches?limit=50");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [editing, setEditing] = useState<Batch | null>(null);
  async function changeStatus(batch: Batch, status: "dispatched" | "delivered" | "cancelled") {
    if (!token) return;
    try {
      await apiFetch(`/api/batches/${encodeURIComponent(batch.id)}/status`, { method: "PATCH", body: JSON.stringify({ status }) }, token);
      setNotice({ message: `Batch marked ${status}.` });
      reload();
    } catch (cause) { setNotice({ message: errorMessage(cause), error: true }); }
  }
  async function remove(batch: Batch) {
    if (!token) return;
    try {
      await apiFetch(`/api/batches/${encodeURIComponent(batch.id)}`, { method: "DELETE" }, token);
      setNotice({ message: "Batch deleted." });
      reload();
    } catch (cause) { setNotice({ message: errorMessage(cause), error: true }); }
  }

  return <section>
    <DashboardTitle eyebrow="YOUR HARVESTS" title="My batches"><Link className="button button-dark" href="/dashboard/operator/add-batch">Add a batch ↗</Link></DashboardTitle>
    <NoticeBox notice={notice}/>
    {loading && <p role="status">Loading your batches…</p>}
    {error && <p className="form-feedback" role="alert">{error}</p>}
    {!loading && !error && !(data?.batches?.length) && <div className="dashboard-empty-state"><h3>No batches yet</h3><p>When you list a harvest, it will appear here.</p><Link className="button button-dark" href="/dashboard/operator/add-batch">Add your first batch ↗</Link></div>}
    {!!data?.batches?.length && <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Harvest</th><th>Harvest date</th><th>Sold / total kg</th><th>Price / kg</th><th>Status</th><th>Actions</th></tr></thead><tbody>{data.batches.map((batch) => <tr key={batch.id}><td><span className="table-harvest">{batch.image && <Image src={batch.image} alt="" width={42} height={42} unoptimized/>}{batch.title}</span></td><td>{batch.harvestDay}</td><td>{batch.soldKg ?? 0} / {batch.totalKg ?? "—"}</td><td>{formatAmount(batch.pricePerKg)}</td><td><span className={`status-badge status-${batch.status ?? "open"}`}>{batch.status ?? "open"}</span></td><td className="dashboard-row-actions">
      {batch.status === "open" && <button className="button button-outline button-small" onClick={() => setEditing(batch)}>Edit</button>}
      {batch.status === "open" && <button className="button button-outline button-small" onClick={() => void changeStatus(batch, "dispatched")}>Mark dispatched</button>}
      {batch.status === "dispatched" && <button className="button button-outline button-small" onClick={() => void changeStatus(batch, "delivered")}>Mark delivered</button>}
      {batch.status === "open" && <ConfirmAction label="Cancel" question="Cancel this open batch? Paid orders will be marked refund pending." onConfirm={() => changeStatus(batch, "cancelled")}/>}
      {batch.status === "open" && (batch.soldKg ?? 0) === 0 && <ConfirmAction label="Delete" question="Delete this batch? This cannot be undone." onConfirm={() => remove(batch)}/>}
      <Link className="button button-outline button-small" href={`/dashboard/operator/my-batches/${encodeURIComponent(batch.id)}`}>Orders</Link>
    </td></tr>)}</tbody></table></div>}
    {editing && <EditBatchForm batch={editing} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); setNotice({ message: "Batch updated." }); }} onError={(message) => setNotice({ message, error: true })}/>}
  </section>;
}

function EditBatchForm({ batch, onCancel, onSaved, onError }: { batch: Batch; onCancel: () => void; onSaved: () => void; onError: (message: string) => void }) {
  const { token } = useAuth();
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || busy) return;
    const form = new FormData(event.currentTarget);
    const payload = {
      title: String(form.get("title")).trim(), description: String(form.get("description")).trim(), image: String(form.get("image")).trim(),
      district: String(form.get("district")), harvestDate: String(form.get("harvestDate")), totalKg: Number(form.get("totalKg")),
      pricePerKg: Number(form.get("pricePerKg")), minOrderKg: Number(form.get("minOrderKg")), deliveryCharge: Number(form.get("deliveryCharge")),
    };
    setBusy(true);
    try {
      await apiFetch(`/api/batches/${encodeURIComponent(batch.id)}`, { method: "PATCH", body: JSON.stringify(payload) }, token);
      onSaved();
    } catch (cause) { onError(errorMessage(cause)); }
    finally { setBusy(false); }
  }
  return <div className="confirm-overlay"><section className="confirm-dialog edit-dialog" role="dialog" aria-modal="true" aria-labelledby="edit-batch-title"><h3 id="edit-batch-title">Edit harvest batch</h3><form className="dashboard-form" onSubmit={submit}>
    <label>Title<input name="title" required minLength={5} maxLength={120} defaultValue={batch.title}/></label>
    <label>Description<textarea name="description" required minLength={20} maxLength={1500} defaultValue={batch.description}/></label>
    <label>Image URL<input name="image" required type="url" pattern="https://.+" defaultValue={batch.image}/></label>
    <label>District<select name="district" required defaultValue={batch.district}>{DISTRICTS.map((district) => <option key={district}>{district}</option>)}</select></label>
    <label>Harvest date<input name="harvestDate" type="date" required min={dhakaToday()} defaultValue={batch.harvestDay}/></label>
    <label>Total kg<input name="totalKg" type="number" min={batch.soldKg ?? 0} step="1" required defaultValue={batch.totalKg}/></label>
    <label>Price per kg<input name="pricePerKg" type="number" min="0.01" step="0.01" required defaultValue={batch.pricePerKg}/></label>
    <label>Minimum order kg<input name="minOrderKg" type="number" min="1" step="1" required defaultValue={batch.minOrderKg}/></label>
    <label>Delivery charge<input name="deliveryCharge" type="number" min="0.01" step="0.01" required defaultValue={batch.deliveryCharge}/></label>
    <div><button type="button" className="button button-outline" onClick={onCancel}>Cancel</button><button className="button button-dark" type="submit" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button></div>
  </form></section></div>;
}

export function OperatorBatchOrdersPage({ batchId }: { batchId: string }) {
  const { data, loading, error } = useApiResource<OperatorOrders>(`/api/batches/${encodeURIComponent(batchId)}/orders?limit=50`);
  const summary = data?.summary;
  return <section>
    <DashboardTitle eyebrow="BUYER LIST" title={data?.batch?.title ?? "Orders for this harvest"}><Link href="/dashboard/operator/my-batches">← My batches</Link></DashboardTitle>
    {loading && <p role="status">Loading buyer orders…</p>}
    {error && <p className="form-feedback" role="alert">{error}</p>}
    {summary && <div className="dashboard-stat-grid"><article className="dashboard-stat"><span>Total orders</span><strong>{summary.totalOrders}</strong></article><article className="dashboard-stat"><span>Kg sold</span><strong>{summary.kgSold}</strong></article><article className="dashboard-stat"><span>Kg left</span><strong>{summary.kgLeft}</strong></article><article className="dashboard-stat"><span>Revenue</span><strong>{formatAmount(summary.revenue)}</strong></article></div>}
    {!loading && !error && !(data?.orders?.length) && <div className="dashboard-empty-state"><h3>No buyer orders yet</h3><p>Orders will appear here as buyers reserve this harvest.</p></div>}
    {!!data?.orders?.length && <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Buyer</th><th>Phone</th><th>Delivery address</th><th>Kg</th><th>Total</th><th>Order</th><th>Payment</th></tr></thead><tbody>{data.orders.map((order) => <tr key={order.id}><td>{order.buyerName}</td><td><a href={`tel:${order.buyerPhone}`}>{order.buyerPhone}</a></td><td>{order.deliveryAddress}, {order.deliveryDistrict}</td><td>{order.quantityKg}</td><td>{formatAmount(order.totalAmount)}</td><td><span className={`status-badge status-${order.status}`}>{order.status}</span></td><td><span className={`status-badge payment-${order.paymentStatus}`}>{order.paymentStatus.replace("_", " ")}</span></td></tr>)}</tbody></table></div>}
  </section>;
}
