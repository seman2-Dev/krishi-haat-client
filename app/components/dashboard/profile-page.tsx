"use client";

import { useEffect, useState, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiFetch, errorMessage } from "../../lib/api";
import { useAuth, type AccountRole } from "../../lib/auth-context";
import { DISTRICTS } from "../../lib/districts";
import { DashboardFrame } from "../dashboard-frame";
import { DashboardTitle, NoticeBox, type Notice } from "./shared";

export function ProfilePage() {
  const router = useRouter();
  const pathname = usePathname();
  const { account, status, error } = useAuth();
  useEffect(() => {
    if (status === "signed-out") router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [pathname, router, status]);
  if (status === "error") return <main id="main" className="dashboard-status wrap" role="alert">{error}</main>;
  if (status !== "signed-in" || !account) return <main id="main" className="dashboard-status wrap" role="status">Loading your profile…</main>;
  return <DashboardFrame role={account.role as AccountRole}><ProfileEditor/></DashboardFrame>;
}

function ProfileEditor() {
  const { account, token, refreshAccount } = useAuth();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !account || busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setNotice(null);
    try {
      let image = String(form.get("image") ?? "").trim();
      const imageFile = form.get("imageFile");
      if (imageFile instanceof File && imageFile.size > 0) {
        if (imageFile.size > 2 * 1024 * 1024) throw new Error("Profile image must be 2 MB or smaller.");
        const upload = new FormData();
        upload.set("file", imageFile);
        const uploaded = await apiFetch<{ url?: string }>("/api/uploads/image", { method: "POST", body: upload }, token);
        if (!uploaded.url) throw new Error("The image service did not return a URL.");
        image = uploaded.url;
      }
      const patch = {
        name: String(form.get("name") ?? "").trim(),
        image,
        phone: String(form.get("phone") ?? "").trim(),
        district: String(form.get("district") ?? ""),
        address: String(form.get("address") ?? "").trim(),
        ...(account.role === "operator" ? { farmName: String(form.get("farmName") ?? "").trim() } : {}),
      };
      await apiFetch("/api/users/me", { method: "PATCH", body: JSON.stringify(patch) }, token);
      await refreshAccount();
      setNotice({ message: "Your profile has been updated." });
    } catch (cause) {
      setNotice({ message: errorMessage(cause), error: true });
    } finally {
      setBusy(false);
    }
  }

  if (!account) return null;
  return <section>
    <DashboardTitle eyebrow="YOUR ACCOUNT" title="Profile details"><p>Your name and photo are shared with your KrishiHaat account.</p></DashboardTitle>
    <NoticeBox notice={notice}/>
    {!account.profileComplete && <p className="verification-banner">Complete your phone and district details so the server can validate future orders.</p>}
    <form className="dashboard-form" onSubmit={submit}>
      <label>Name<input name="name" minLength={2} maxLength={80} required defaultValue={account.name}/></label>
      <label>Email<input value={account.email} readOnly/></label>
      <label>Role<input value={account.role} readOnly/></label>
      <label>Photo URL<input name="image" type="url" defaultValue={account.image ?? ""} placeholder="https://…"/></label>
      <label>Or upload a photo<input name="imageFile" type="file" accept="image/jpeg,image/png,image/webp"/></label>
      <label>Phone<input name="phone" type="tel" pattern="(\+?88)?01[3-9][0-9]{8}" defaultValue={account.phone ?? ""} placeholder="01XXXXXXXXX"/></label>
      <label>District<select name="district" defaultValue={account.district ?? ""}><option value="">Select a district</option>{DISTRICTS.map((district) => <option key={district}>{district}</option>)}</select></label>
      <label>Address<textarea name="address" maxLength={300} defaultValue={account.address ?? ""}/></label>
      {account.role === "operator" && <label>Farm / group name<input name="farmName" minLength={2} maxLength={100} defaultValue={account.farmName ?? ""}/></label>}
      <button className="button button-dark" type="submit" disabled={busy}>{busy ? "Saving profile…" : "Save profile"} ↗</button>
    </form>
  </section>;
}
