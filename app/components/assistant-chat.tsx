"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { apiFetch, errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth-context";

type Recommendation = { id: string; title: string; district?: string };
type Turn = { role: "user" | "assistant"; text: string; recommendations?: Recommendation[]; error?: boolean };

const prompts = ["What’s in season?", "Which harvests are grown in Rajshahi?", "How does pre-ordering work?"];

export function AssistantChat() {
  const { account, token } = useAuth();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function ask(value: string) {
    const question = value.trim();
    if (!question || question.length > 300 || busy) return;
    const history = turns.filter((turn) => !turn.error).slice(-4).map(({ role, text }) => ({ role, text: text.slice(0, 500) }));
    setTurns((current) => [...current, { role: "user", text: question }]);
    setMessage("");
    setBusy(true);
    try {
      const buyer = account?.role === "user" && token;
      const response = await apiFetch<{ reply?: unknown; recommendations?: unknown }>(buyer ? "/api/ai/chat" : "/api/ai/public-chat", {
        method: "POST",
        body: JSON.stringify({ message: question, history }),
      }, buyer ? token : undefined);
      if (typeof response.reply !== "string") throw new Error("The harvest assistant returned an invalid reply.");
      const recommendations = Array.isArray(response.recommendations) ? response.recommendations.flatMap((value) => {
        if (!value || typeof value !== "object") return [];
        const item = value as Record<string, unknown>;
        return typeof item.id === "string" && typeof item.title === "string"
          ? [{ id: item.id, title: item.title, district: typeof item.district === "string" ? item.district : undefined }]
          : [];
      }).slice(0, 3) : [];
      setTurns((current) => [...current, { role: "assistant", text: response.reply as string, recommendations }]);
    } catch (error) {
      setTurns((current) => [...current, { role: "assistant", text: errorMessage(error), error: true }]);
    } finally {
      setBusy(false);
    }
  }

  return <section className="assistant-live" aria-label="Harvest assistant">
    <div className="assistant-live-log" role="log" aria-live="polite">
      {turns.length === 0 && <div className="assistant-message"><span>🥬 / KRISHIHAAT</span><p>Ask what’s growing, where a harvest comes from, or how the market works.</p></div>}
      {turns.map((turn, index) => <article className={`assistant-turn assistant-turn-${turn.role}${turn.error ? " assistant-turn-error" : ""}`} key={`${turn.role}-${index}`}><p>{turn.text}</p>{turn.recommendations?.map((item) => <Link className="assistant-recommendation" href={`/batches/${encodeURIComponent(item.id)}`} key={item.id}>{item.title}{item.district ? ` · ${item.district}` : ""} ↗</Link>)}</article>)}
      {busy && <p className="assistant-thinking" role="status">The harvest desk is thinking…</p>}
    </div>
    {turns.length === 0 && <div className="assistant-suggestions">{prompts.map((prompt) => <button key={prompt} type="button" onClick={() => void ask(prompt)}>{prompt}</button>)}</div>}
    <form className="assistant-live-form" onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void ask(message); }}>
      <label className="sr-only" htmlFor="assistant-message">Your question</label><input id="assistant-message" value={message} maxLength={300} onChange={(event) => setMessage(event.target.value)} placeholder="Ask about this season…" disabled={busy}/>
      <button className="button button-dark" type="submit" disabled={busy || !message.trim()}>Ask ↗</button>
    </form>
    <p className="assistant-disclaimer">Public questions use open harvest information only. Don’t share account or payment details.</p>
  </section>;
}
