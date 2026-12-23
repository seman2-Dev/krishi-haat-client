"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";

const VISITED_KEY = "krishihaat-welcome-seen-v1";
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}
function isFirstVisit() {
  try { return window.localStorage.getItem(VISITED_KEY) !== "yes"; } catch { return false; }
}

export function WelcomePopup() {
  const dialog = useRef<HTMLDialogElement>(null);
  const shouldOpen = useSyncExternalStore(subscribe, isFirstVisit, () => false);

  useEffect(() => {
    if (shouldOpen && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [shouldOpen]);

  function dismiss() {
    try { window.localStorage.setItem(VISITED_KEY, "yes"); } catch { /* The dialog can still close when storage is unavailable. */ }
    dialog.current?.close();
  }

  return <dialog ref={dialog} className="welcome-dialog" aria-labelledby="welcome-title" aria-describedby="welcome-description" onClose={() => { try { window.localStorage.setItem(VISITED_KEY, "yes"); } catch { /* Ignore unavailable storage. */ } }} onClick={event => { if (event.target === dialog.current) dismiss(); }}>
    <button className="welcome-close" type="button" onClick={dismiss} aria-label="Close welcome message">×</button>
    <div className="welcome-copy"><p className="eyebrow">A NOTE FROM KRISHIHAAT / 01</p><span className="welcome-seal" aria-hidden="true">kh<span>✳</span></span><p className="welcome-step">A LITTLE CLOSER TO THE SOURCE</p><h2 id="welcome-title">Good food<br/>has a way <em>home.</em></h2><p id="welcome-description">Meet the growers, gardens, and seasonal harvests bringing Bangladesh a little closer to its food.</p><Link className="button button-dark" href="/batches" onClick={dismiss}>Explore the harvest <span>↗</span></Link><button className="welcome-skip" type="button" onClick={dismiss}>I’ll take a look around first</button><small>REAL GROWERS · SEASONAL FOOD · A BETTER WAY TO MEET</small></div>
    <div className="welcome-art"><Image src="/images/vegetables.png" alt="A colourful market display of fresh seasonal vegetables" fill sizes="(max-width: 650px) 100vw, 48vw"/><div className="welcome-art-wash"/><div className="welcome-art-label"><span>THIS SEASON</span><b>grown<br/>together</b><span>BANGLADESH · FIELD NOTE 01</span></div><span className="welcome-asterisk" aria-hidden="true">✳</span></div>
  </dialog>;
}
