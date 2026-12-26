"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

type ToastMessage = { id: number; message: string; error: boolean };
type ToastContextValue = (message: string, error?: boolean) => void;
const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const notify = useCallback((message: string, error = false) => {
    setToast({ id: Date.now(), message, error });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5_000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return <ToastContext.Provider value={notify}>
    {children}
    {toast && <div className={`toast-viewport${toast.error ? " toast-error" : ""}`} key={toast.id} role={toast.error ? "alert" : "status"} aria-live={toast.error ? "assertive" : "polite"}>
      <span>{toast.message}</span><button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}>×</button>
    </div>}
  </ToastContext.Provider>;
}

export function useToast() {
  const notify = useContext(ToastContext);
  if (!notify) throw new Error("useToast must be used inside ToastProvider.");
  return notify;
}
