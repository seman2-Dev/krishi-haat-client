"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "./api";
import { useAuth } from "./auth-context";

export function useApiResource<T>(path: string) {
  const { token } = useAuth();
  const [state, setState] = useState<{ path: string; data: T | null; loading: boolean; error: string }>({ path, data: null, loading: true, error: "" });
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!token) return;
    let active = true;
    void apiFetch<T>(path, {}, token).then((result) => {
      if (active) setState({ path, data: result, loading: false, error: "" });
    }).catch((cause: unknown) => {
      if (active) setState({ path, data: null, loading: false, error: cause instanceof Error ? cause.message : "Unable to load this information." });
    });
    return () => { active = false; };
  }, [path, token, revision]);

  const current = state.path === path ? state : { path, data: null, loading: true, error: "" };
  return { data: current.data, loading: current.loading, error: current.error, reload: () => setRevision((value) => value + 1) };
}
