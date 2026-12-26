"use client";

import { useEffect, useState } from "react";
import { useToast } from "../toast-context";

export type Notice = { message: string; error?: boolean };

export function DashboardTitle({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return <div className="dashboard-page-title"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{children}</div>;
}

export function NoticeBox({ notice }: { notice: Notice | null }) {
  const notify = useToast();
  useEffect(() => {
    if (notice) notify(notice.message, notice.error);
  }, [notice, notify]);
  return notice ? <p className={notice.error ? "form-feedback" : "success-feedback"} role={notice.error ? "alert" : "status"}>{notice.message}</p> : null;
}

export function ConfirmAction({
  label,
  question,
  disabled,
  onConfirm,
}: {
  label: string;
  question: string;
  disabled?: boolean;
  onConfirm: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  async function confirm() {
    setBusy(true);
    try {
      await onConfirm();
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }
  return <>
    <button type="button" className="button button-outline button-small" disabled={disabled || busy} onClick={() => setOpen(true)}>{label}</button>
    {open && <div className="confirm-overlay"><section className="confirm-dialog" role="alertdialog" aria-modal="true"><p>{question}</p><div><button type="button" className="button button-outline" onClick={() => setOpen(false)} disabled={busy}>Keep it</button><button type="button" className="button button-dark" onClick={() => void confirm()} disabled={busy}>{busy ? "Please wait…" : "Confirm"}</button></div></section></div>}
  </>;
}

export function formatAmount(value: number) {
  return `৳${value.toLocaleString("en-BD")}`;
}

export function formatTimestamp(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" }).format(date);
}
