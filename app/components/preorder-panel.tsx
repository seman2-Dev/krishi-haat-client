"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuth } from "../lib/auth-context";
import { apiFetch, errorMessage } from "../lib/api";
import { DISTRICTS } from "../lib/districts";
import type { Batch } from "../lib/market";
import { useToast } from "./toast-context";

const blockMessage: Record<string, string> = {
  NOT_OPEN: "This harvest is no longer open for pre-orders.",
  HARVEST_DATE_PASSED: "The harvest date has passed, so pre-orders are closed.",
  SOLD_OUT: "This harvest is sold out.",
};

export function PreOrderPanel({ batch }: { batch: Batch }) {
  const { account, status, token } = useAuth();
  const notify = useToast();
  const [quantity, setQuantity] = useState(String(batch.minOrderKg));
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const amount = Number(quantity);
  const validQuantity = Number.isInteger(amount) && amount >= batch.minOrderKg && amount <= batch.availableKg;
  const total = validQuantity ? amount * batch.pricePerKg + (batch.deliveryCharge ?? 0) : null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!account || account.role !== "user" || !token || !validQuantity || busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      const result = await apiFetch<{ gatewayUrl: string }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          batchId: batch.id,
          quantityKg: amount,
          buyerPhone: String(form.get("buyerPhone") ?? "").trim(),
          deliveryAddress: String(form.get("deliveryAddress") ?? "").trim(),
          deliveryDistrict: String(form.get("deliveryDistrict") ?? ""),
        }),
      }, token);
      if (!result.gatewayUrl || !/^https:\/\//i.test(result.gatewayUrl)) throw new Error("The payment provider did not return a valid checkout link.");
      window.location.assign(result.gatewayUrl);
    } catch (error) {
      const text = errorMessage(error);
      setMessage(text);
      notify(text, true);
      setBusy(false);
    }
  }

  return <section className="detail-order" aria-labelledby="preorder-title">
    <p id="preorder-title">YOUR SHARE</p>
    <strong>৳{batch.pricePerKg}<small> / kg</small></strong>
    <p>Minimum {batch.minOrderKg} kg · Delivery ৳{batch.deliveryCharge ?? 0}</p>
    {!batch.canOrder ? <><p className="form-feedback" role="status">{blockMessage[batch.orderBlockReason ?? ""] ?? "Pre-orders are unavailable for this harvest."}</p><button className="button button-disabled" disabled>Pre-order unavailable</button></> :
    status === "loading" ? <p role="status">Checking your account…</p> :
    status === "error" ? <p className="form-feedback" role="alert">Unable to verify your account right now.</p> :
    !account ? <><p>Sign in as a buyer to reserve your share of this harvest.</p><Link className="button button-dark" href={`/login?next=${encodeURIComponent(`/batches/${batch.id}`)}`}>Log in to pre-order ↗</Link></> :
    account.role !== "user" ? <><p>Only buyers can place orders.</p><button className="button button-disabled" disabled>Pre-order unavailable</button></> :
    <form onSubmit={submit} className="preorder-form">
      <label>Name<input value={account.name} readOnly aria-label="Your name"/></label>
      <label>Email<input value={account.email} readOnly aria-label="Your email"/></label>
      <label>Phone<input required type="tel" name="buyerPhone" defaultValue={account.phone ?? ""} pattern="(\+?88)?01[3-9][0-9]{8}" title="Enter a valid Bangladesh mobile number."/></label>
      <label>Delivery district<select required name="deliveryDistrict" defaultValue={account.district ?? ""}><option value="" disabled>Select your district</option>{DISTRICTS.map((district) => <option key={district}>{district}</option>)}</select></label>
      <label>Delivery address<textarea required name="deliveryAddress" maxLength={300} defaultValue={account.address ?? ""}/></label>
      <label>Quantity (kg)<input required type="number" name="quantityKg" min={batch.minOrderKg} max={batch.availableKg} step={1} value={quantity} onChange={(event) => setQuantity(event.target.value)}/></label>
      {quantity && !validQuantity && <small className="field-error">Choose a whole number from {batch.minOrderKg} to {batch.availableKg} kg.</small>}
      <div className="order-total"><span>{validQuantity ? `${amount} kg × ৳${batch.pricePerKg} + ৳${batch.deliveryCharge ?? 0} delivery` : "Enter a valid quantity"}</span><b>{total === null ? "—" : `৳${total.toLocaleString("en-BD")}`}</b></div>
      {message && <p className="form-feedback" role="alert">{message}</p>}
      <button className="button button-dark" type="submit" disabled={busy || !validQuantity}>{busy ? "Opening secure checkout…" : "Continue to secure checkout"} <span>↗</span></button>
    </form>}
  </section>;
}
