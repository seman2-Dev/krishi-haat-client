"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth-context";

type OrderSummary = {
  id: string;
  batchId: string;
  batchTitle: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  tranId: string;
};

export function PaymentOutcome({ outcome, tranId }: { outcome: string; tranId: string }) {
  const router = useRouter();
  const { token, status } = useAuth();
  const [order, setOrder] = useState<OrderSummary | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [timedOut, setTimedOut] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    if (status === "signed-out") router.replace(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
  }, [router, status]);

  useEffect(() => {
    if (!token || !tranId) return;

    let active = true;
    let attempts = 0;
    let timer: number | undefined;
    const load = async () => {
      try {
        const result = await apiFetch<{ order?: OrderSummary }>(`/api/orders/by-tran/${encodeURIComponent(tranId)}`, {}, token);
        if (!result.order) throw new Error("The server did not return this order.");
        if (!active) return;
        setOrder(result.order);
        setError("");
        setLoading(false);
        if (result.order.status === "pending" && attempts < 5) {
          attempts += 1;
          timer = window.setTimeout(() => void load(), 2_000);
        } else if (result.order.status === "pending") {
          setTimedOut(true);
        }
      } catch (cause) {
        if (!active) return;
        if (cause instanceof ApiError && cause.status === 401) {
          setError("Please log in again to view your order.");
        } else {
          setError(cause instanceof Error ? cause.message : "Unable to check your payment status.");
        }
        setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [refreshCount, status, token, tranId]);

  if (!tranId) return <main id="main" className="payment-page wrap" role="alert"><h1>Payment reference missing</h1><p>The payment reference is missing from this link.</p><Link className="button button-dark" href="/dashboard/user/orders">My orders ↗</Link></main>;
  if (status === "signed-out") return <main id="main" className="payment-page wrap" role="status">Returning you to sign in…</main>;
  if (status === "loading" || loading) return <main id="main" className="payment-page wrap" role="status">Checking your payment…</main>;
  if (status === "error") return <main id="main" className="payment-page wrap"><h1>We couldn’t verify your session.</h1><p>Please log in to view your payment result.</p><Link className="button button-dark" href="/login">Log in ↗</Link></main>;
  if (error) return <main id="main" className="payment-page wrap" role="alert"><h1>Payment status unavailable</h1><p>{error}</p><Link className="button button-dark" href="/dashboard/user/orders">My orders ↗</Link></main>;

  const pending = !order || order.status === "pending";
  const refunded = order?.status === "cancelled" && order.paymentStatus === "refund_pending";
  const paid = order?.status === "confirmed" && order.paymentStatus === "paid";
  const failed = order?.status === "failed" && order.paymentStatus === "unpaid";
  const title = paid ? "Your harvest is reserved." : refunded ? "A refund is pending." : failed ? "No payment was taken." : pending ? "Confirming your payment…" : outcome === "cancel" ? "Checkout was cancelled." : "Payment update";

  return <main id="main" className="payment-page wrap">
    <span className="eyebrow">THE HARVEST DESK / PAYMENT UPDATE</span>
    <h1>{title}</h1>
    {pending ? <p>{timedOut ? "Your payment is still confirming. Check My Orders shortly for the latest status." : "We’re waiting for the server to confirm the payment. Please keep this page open."}</p>
      : refunded ? <p>Your payment was received, but this batch just sold out. Your order is cancelled and a refund is pending.</p>
      : failed ? <p>Nothing was charged. You can return to the harvest and try again.</p>
      : order ? <div className="payment-summary"><p><b>{order.batchTitle}</b></p><p>{order.quantityKg} kg · ৳{order.totalAmount.toLocaleString("en-BD")}</p><p>Transaction: {order.tranId}</p></div>
      : <p>We couldn’t find an order for this payment reference.</p>}
    {pending && order && <div className="payment-summary"><p><b>{order.batchTitle}</b></p><p>{order.quantityKg} kg · ৳{order.totalAmount.toLocaleString("en-BD")}</p><p>Transaction: {order.tranId}</p></div>}
    <div className="payment-actions">
      {pending || paid || refunded ? <Link className="button button-dark" href="/dashboard/user/orders">My orders ↗</Link> : order ? <Link className="button button-dark" href={`/batches/${order.batchId}`}>Back to this harvest ↗</Link> : <Link className="button button-dark" href="/batches">Browse harvests ↗</Link>}
      {pending && <button className="button button-outline" type="button" onClick={() => { setLoading(true); setTimedOut(false); setRefreshCount((value) => value + 1); }}>Check again</button>}
    </div>
  </main>;
}
