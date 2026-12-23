"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Recommendation = { id: string; title: string; district?: string };
type Turn = { role: "user" | "assistant"; text: string; error?: boolean; recommendations?: Recommendation[] };
type ChatResponse = { reply?: unknown; recommendations?: unknown; error?: { code?: string; message?: string } };

const suggestions = ["What’s in season?", "How do pre-orders work?", "Where is this harvest from?"];
const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "");

function describeError(error: unknown) {
  if (error instanceof Error && error.message === "AI_DISABLED") return "The harvest desk is taking a break. You can still browse all open harvests.";
  if (error instanceof Error && error.message === "AI_RATE_LIMITED") return "We’ve had lots of questions just now. Please wait a moment and try again.";
  if (error instanceof Error && error.message === "AI_TIMEOUT") return "That took too long. Please try your question again.";
  return "The harvest desk is unavailable right now. Please browse the open harvests or try again soon.";
}

export function SupportAgent() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const logEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  useEffect(() => {
    logEnd.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "end" });
  }, [turns, busy]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function send(raw: string) {
    const text = raw.trim();
    if (!text || text.length > 300 || busy) return;
    const history = turns.filter((turn) => !turn.error).slice(-4).map(({ role, text: turnText }) => ({ role, text: turnText.slice(0, 500) }));
    setTurns((current) => [...current, { role: "user", text }]);
    setMessage("");
    setBusy(true);

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 25_000);
    try {
      const response = await fetch(`${apiBase}/api/ai/public-chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ message: text, history }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => null) as ChatResponse | null;
      if (!response.ok) throw new Error(data?.error?.code ?? "REQUEST_FAILED");
      if (typeof data?.reply !== "string") throw new Error("INVALID_REPLY");
      const recommendations = Array.isArray(data.recommendations) ? data.recommendations.flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const batch = item as Record<string, unknown>;
        return typeof batch.id === "string" && typeof batch.title === "string"
          ? [{ id: batch.id, title: batch.title, district: typeof batch.district === "string" ? batch.district : undefined }]
          : [];
      }).slice(0, 3) : [];
      setTurns((current) => [...current, { role: "assistant", text: data.reply as string, recommendations }]);
    } catch (error) {
      const failure = error instanceof Error && error.name === "AbortError" ? new Error("AI_TIMEOUT") : error;
      setTurns((current) => [...current, { role: "assistant", text: describeError(failure), error: true }]);
    } finally {
      window.clearTimeout(timeout);
      setBusy(false);
    }
  }

  return <div className="support-agent">
    {open && <section className="support-panel" role="dialog" aria-label="KrishiHaat support chat">
      <header className="support-panel-head"><span className="support-agent-avatar" aria-hidden="true">kh</span><span className="support-agent-title"><b>THE HARVEST DESK</b><small><i/> HERE TO HELP</small></span><button className="support-close" type="button" aria-label="Close support chat" onClick={() => setOpen(false)}>×</button></header>
      <div className="support-log" role="log" aria-live="polite" aria-label="Conversation">
        {turns.length === 0 && <div className="support-welcome"><span>🥬 / KRISHIHAAT</span><p>Hi there. What would you like to know about the harvest?</p><div className="support-suggestions">{suggestions.map((suggestion) => <button key={suggestion} type="button" onClick={() => void send(suggestion)}>{suggestion}</button>)}</div></div>}
        {turns.map((turn, index) => <div className={`support-message support-message-${turn.role}${turn.error ? " support-message-error" : ""}`} key={`${turn.role}-${index}`}><p>{turn.text}</p>{turn.recommendations?.length ? <div className="support-recommendations">{turn.recommendations.map((batch) => <Link href={`/batches/${encodeURIComponent(batch.id)}`} key={batch.id}>{batch.title}{batch.district ? <small>{batch.district}</small> : null}<span>↗</span></Link>)}</div> : null}</div>)}
        {busy && <p className="support-thinking" role="status">The harvest desk is thinking…</p>}
        <div ref={logEnd}/>
      </div>
      <form className="support-form" onSubmit={(event) => { event.preventDefault(); void send(message); }}>
        <label className="sr-only" htmlFor="support-question">Your question</label><input ref={input} id="support-question" value={message} maxLength={300} onChange={(event) => setMessage(event.target.value)} placeholder="Ask about this harvest…" autoComplete="off"/>
        <button type="submit" disabled={busy || !message.trim()} aria-label="Send message"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></button>
      </form>
      <p className="support-note">Public harvest information only. Don’t share private account details.</p>
    </section>}
    <button className={`support-launcher${open ? " is-open" : ""}`} type="button" aria-label={open ? "Close the harvest desk" : "Open the harvest desk"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
      {open ? <span className="support-launcher-x" aria-hidden="true">×</span> : <><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 8 8 0 0 1-3.4-.75L4 20l1.5-4.4A7.5 7.5 0 1 1 20 11.5Z"/><path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01"/></svg><span>Ask the harvest desk</span><i aria-hidden="true"/></>}
    </button>
  </div>;
}
