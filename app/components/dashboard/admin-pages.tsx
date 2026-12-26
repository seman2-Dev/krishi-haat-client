"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { apiFetch, errorMessage } from "../../lib/api";
import { useAuth } from "../../lib/auth-context";
import { useApiResource } from "../../lib/use-api-resource";
import { DashboardTitle, ConfirmAction, formatAmount, formatTimestamp, NoticeBox, type Notice } from "./shared";

type Crop = { id: string; name: string; category: string; image: string; season?: string; description?: string; isActive: boolean; batchCount?: number };
type AdminUser = { id: string; name: string; email: string; image: string | null; role: string; district: string | null; farmName: string | null; isVerified: boolean; createdAt: string | null };
type AdminBatch = { id: string; title: string; cropName: string; district: string; harvestDay: string; operatorName: string; farmName: string; totalKg: number; soldKg: number; status: string };
type AdminPayment = { id: string; tranId: string; buyerEmail: string; operatorEmail: string; cropName: string; amount: number; cardType: string | null; status: string; createdAt: string };

const cropCategories = ["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"];

export function AdminCropsPage() {
  const { token } = useAuth();
  const [status, setStatus] = useState("all");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [editing, setEditing] = useState<Crop | null | undefined>(undefined);
  const { data, loading, error, reload } = useApiResource<{ crops?: Crop[] }>(`/api/admin/crops?status=${status}&limit=100`);

  async function setActive(crop: Crop, isActive: boolean) {
    if (!token) return;
    try {
      await apiFetch(`/api/crops/${encodeURIComponent(crop.id)}`, { method: "PATCH", body: JSON.stringify({ isActive }) }, token);
      setNotice({ message: `${crop.name} is now ${isActive ? "active" : "inactive"}.` });
      reload();
    } catch (cause) { setNotice({ message: errorMessage(cause), error: true }); }
  }
  async function remove(crop: Crop) {
    if (!token) return;
    try {
      await apiFetch(`/api/crops/${encodeURIComponent(crop.id)}`, { method: "DELETE" }, token);
      setNotice({ message: `${crop.name} was deleted.` });
      reload();
    } catch (cause) { setNotice({ message: errorMessage(cause), error: true }); }
  }

  return <section>
    <DashboardTitle eyebrow="MASTER DATA" title="Manage crops"><button className="button button-dark" onClick={() => setEditing(null)}>Add crop ↗</button></DashboardTitle>
    <label className="dashboard-filter">Show <select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All crops</option><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
    <NoticeBox notice={notice}/>
    {loading && <p role="status">Loading crops…</p>}{error && <p className="form-feedback" role="alert">{error}</p>}
    {!loading && !error && !(data?.crops?.length) && <div className="dashboard-empty-state"><h3>No crops in this view</h3><p>Add crops to the master list before operators create new batches.</p></div>}
    {!!data?.crops?.length && <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Crop</th><th>Category</th><th>Season</th><th>Batches</th><th>Status</th><th>Actions</th></tr></thead><tbody>{data.crops.map((crop) => <tr key={crop.id}><td><span className="table-harvest">{crop.image && <Image src={crop.image} alt="" width={42} height={42} unoptimized/>}{crop.name}</span></td><td>{crop.category}</td><td>{crop.season || "—"}</td><td>{crop.batchCount ?? "—"}</td><td><span className={`status-badge ${crop.isActive ? "status-open" : "status-cancelled"}`}>{crop.isActive ? "Active" : "Inactive"}</span></td><td className="dashboard-row-actions"><button className="button button-outline button-small" onClick={() => setEditing(crop)}>Edit</button><button className="button button-outline button-small" onClick={() => void setActive(crop, !crop.isActive)}>{crop.isActive ? "Deactivate" : "Activate"}</button><ConfirmAction label="Delete" question={crop.batchCount ? `This crop is used by ${crop.batchCount} batch(es) and cannot be deleted. Deactivate it instead?` : `Delete ${crop.name}? This cannot be undone.`} disabled={(crop.batchCount ?? 0) > 0} onConfirm={() => remove(crop)}/></td></tr>)}</tbody></table></div>}
    {editing !== undefined && <CropEditor crop={editing ?? undefined} onCancel={() => setEditing(undefined)} onSaved={() => { setEditing(undefined); reload(); setNotice({ message: "Crop saved." }); }} onError={(message) => setNotice({ message, error: true })}/>}
  </section>;
}

function CropEditor({ crop, onCancel, onSaved, onError }: { crop?: Crop; onCancel: () => void; onSaved: () => void; onError: (message: string) => void }) {
  const { token } = useAuth();
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || busy) return;
    const form = new FormData(event.currentTarget);
    const payload = { name: String(form.get("name")).trim(), category: String(form.get("category")), image: String(form.get("image")).trim(), season: String(form.get("season")).trim(), description: String(form.get("description")).trim() };
    setBusy(true);
    try {
      await apiFetch(crop ? `/api/crops/${encodeURIComponent(crop.id)}` : "/api/crops", { method: crop ? "PATCH" : "POST", body: JSON.stringify(payload) }, token);
      onSaved();
    } catch (cause) { onError(errorMessage(cause)); }
    finally { setBusy(false); }
  }
  return <div className="confirm-overlay"><section className="confirm-dialog edit-dialog" role="dialog" aria-modal="true" aria-labelledby="crop-editor-title"><h3 id="crop-editor-title">{crop ? "Edit crop" : "Add a crop"}</h3><form className="dashboard-form" onSubmit={submit}>
    <label>Name<input name="name" minLength={2} maxLength={80} required defaultValue={crop?.name ?? ""}/></label>
    <label>Category<select name="category" required defaultValue={crop?.category ?? ""}><option value="" disabled>Select a category</option>{cropCategories.map((category) => <option key={category}>{category}</option>)}</select></label>
    <label>Image URL<input name="image" type="url" pattern="https://.+" required defaultValue={crop?.image ?? ""}/></label>
    <label>Season<input name="season" maxLength={60} defaultValue={crop?.season ?? ""}/></label>
    <label>Description<textarea name="description" maxLength={500} defaultValue={crop?.description ?? ""}/></label>
    <div><button type="button" className="button button-outline" onClick={onCancel}>Cancel</button><button className="button button-dark" type="submit" disabled={busy}>{busy ? "Saving…" : "Save crop"}</button></div>
  </form></section></div>;
}

export function AdminUsersPage() {
  const { token } = useAuth();
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const query = new URLSearchParams({ limit: "50" });
  if (role) query.set("role", role);
  if (search.trim()) query.set("search", search.trim().slice(0, 100));
  const { data, loading, error, reload } = useApiResource<{ users?: AdminUser[] }>(`/api/admin/users?${query.toString()}`);

  async function verify(user: AdminUser, isVerified: boolean) {
    if (!token) return;
    try {
      await apiFetch(`/api/admin/users/${encodeURIComponent(user.id)}/verify`, { method: "PATCH", body: JSON.stringify({ isVerified }) }, token);
      setNotice({ message: `${user.name} is ${isVerified ? "verified" : "unverified"}.` });
      reload();
    } catch (cause) { setNotice({ message: errorMessage(cause), error: true }); }
  }

  return <section>
    <DashboardTitle eyebrow="ACCOUNT MANAGEMENT" title="People in the market"/>
    <div className="dashboard-filters"><label>Role <select value={role} onChange={(event) => setRole(event.target.value)}><option value="">Everyone</option><option value="user">Buyer</option><option value="operator">Operator</option><option value="admin">Admin</option></select></label><label>Search <input value={search} maxLength={100} onChange={(event) => setSearch(event.target.value)} placeholder="Name or email"/></label></div>
    <NoticeBox notice={notice}/>
    {loading && <p role="status">Loading accounts…</p>}{error && <p className="form-feedback" role="alert">{error}</p>}
    {!loading && !error && !(data?.users?.length) && <div className="dashboard-empty-state"><h3>No accounts found</h3><p>Try another role or search.</p></div>}
    {!!data?.users?.length && <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Person</th><th>Email</th><th>Role</th><th>District</th><th>Joined</th><th>Verification</th><th>Action</th></tr></thead><tbody>{data.users.map((user) => <tr key={user.id}><td><span className="table-harvest">{user.image && <Image src={user.image} alt="" width={38} height={38} unoptimized/>}{user.name}</span>{user.farmName && <small>{user.farmName}</small>}</td><td>{user.email}</td><td>{user.role}</td><td>{user.district ?? "—"}</td><td>{formatTimestamp(user.createdAt)}</td><td>{user.role === "operator" ? <span className={`status-badge ${user.isVerified ? "status-open" : "status-pending"}`}>{user.isVerified ? "Verified" : "Waiting"}</span> : "—"}</td><td>{user.role === "operator" && <button className="button button-outline button-small" onClick={() => void verify(user, !user.isVerified)}>{user.isVerified ? "Unverify" : "Verify"}</button>}</td></tr>)}</tbody></table></div>}
  </section>;
}

export function AdminBatchesPage() {
  const [status, setStatus] = useState("");
  const query = new URLSearchParams({ limit: "50" });
  if (status) query.set("status", status);
  const { data, loading, error } = useApiResource<{ batches?: AdminBatch[] }>(`/api/admin/batches?${query.toString()}`);
  return <section>
    <DashboardTitle eyebrow="MARKET MONITORING" title="All harvest batches"><label className="dashboard-filter">Status <select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Every status</option>{["open", "dispatched", "delivered", "cancelled"].map((item) => <option key={item}>{item}</option>)}</select></label></DashboardTitle>
    {loading && <p role="status">Loading batches…</p>}{error && <p className="form-feedback" role="alert">{error}</p>}
    {!loading && !error && !(data?.batches?.length) && <div className="dashboard-empty-state"><h3>No batches found</h3></div>}
    {!!data?.batches?.length && <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Batch</th><th>Operator</th><th>Crop</th><th>Harvest</th><th>Sold / total kg</th><th>Status</th></tr></thead><tbody>{data.batches.map((batch) => <tr key={batch.id}><td>{batch.title}</td><td>{batch.farmName || batch.operatorName}</td><td>{batch.cropName}</td><td>{batch.harvestDay}</td><td>{batch.soldKg} / {batch.totalKg}</td><td><span className={`status-badge status-${batch.status}`}>{batch.status}</span></td></tr>)}</tbody></table></div>}
  </section>;
}

export function AdminTransactionsPage() {
  const [status, setStatus] = useState("");
  const query = new URLSearchParams({ limit: "50" });
  if (status) query.set("status", status);
  const { data, loading, error } = useApiResource<{ payments?: AdminPayment[]; totalValidRevenue?: number }>(`/api/admin/payments?${query.toString()}`);
  return <section>
    <DashboardTitle eyebrow="PAYMENT MONITORING" title="Transactions"><label className="dashboard-filter">Status <select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Every status</option>{["VALID", "FAILED", "CANCELLED"].map((item) => <option key={item}>{item}</option>)}</select></label></DashboardTitle>
    <div className="dashboard-revenue-summary"><span>Total valid revenue</span><strong>{formatAmount(data?.totalValidRevenue ?? 0)}</strong></div>
    {loading && <p role="status">Loading transactions…</p>}{error && <p className="form-feedback" role="alert">{error}</p>}
    {!loading && !error && !(data?.payments?.length) && <div className="dashboard-empty-state"><h3>No transactions in this view</h3><p>Payment records will appear here as buyers check out.</p></div>}
    {!!data?.payments?.length && <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Transaction ID</th><th>Buyer</th><th>Operator</th><th>Crop</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead><tbody>{data.payments.map((payment) => <tr key={payment.id}><td>{payment.tranId}</td><td>{payment.buyerEmail}</td><td>{payment.operatorEmail}</td><td>{payment.cropName}</td><td>{formatAmount(payment.amount)}</td><td>{payment.cardType ?? "—"}</td><td><span className={`status-badge payment-${payment.status.toLowerCase()}`}>{payment.status}</span></td><td>{formatTimestamp(payment.createdAt)}</td></tr>)}</tbody></table></div>}
  </section>;
}
