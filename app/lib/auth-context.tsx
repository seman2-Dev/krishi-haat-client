"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { ApiError, apiFetch } from "./api";

export type AccountRole = "user" | "operator" | "admin";

export type Account = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: AccountRole;
  phone: string | null;
  district: string | null;
  address: string | null;
  farmName: string | null;
  isVerified: boolean;
  profileComplete: boolean;
  missingProfileFields: string[];
};

type SessionStatus = "loading" | "signed-in" | "signed-out" | "error";
type AuthContextValue = {
  status: SessionStatus;
  account: Account | null;
  token: string | null;
  error: string | null;
  signIn: (email: string, password: string) => Promise<Account>;
  signUp: (input: SignUpInput) => Promise<Account>;
  signOut: () => Promise<void>;
  refreshAccount: () => Promise<Account>;
};

export type SignUpInput = {
  name: string;
  email: string;
  password: string;
  phone: string;
  district: string;
  role: "user" | "operator";
  farmName?: string;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function readToken(): Promise<string> {
  const result = await apiFetch<{ token?: unknown }>("/api/auth/token");
  if (typeof result.token !== "string" || !result.token) throw new Error("The server did not return a session token.");
  return result.token;
}

async function readAccount(token: string): Promise<Account> {
  const result = await apiFetch<{ user?: Account }>("/api/users/me", {}, token);
  if (!result.user) throw new Error("The server did not return your account details.");
  return result.user;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [account, setAccount] = useState<Account | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const restoredToken = await readToken();
        const restoredAccount = await readAccount(restoredToken);
        if (!active) return;
        setToken(restoredToken);
        setAccount(restoredAccount);
        setStatus("signed-in");
      } catch (cause) {
        if (!active) return;
        if (cause instanceof ApiError && (cause.status === 401 || cause.status === 403)) {
          setStatus("signed-out");
          return;
        }
        setError(cause instanceof Error ? cause.message : "Unable to check your session.");
        setStatus("error");
      }
    })();
    return () => { active = false; };
  }, []);

  async function finishAuthentication() {
    const nextToken = await readToken();
    const nextAccount = await readAccount(nextToken);
    setToken(nextToken);
    setAccount(nextAccount);
    setError(null);
    setStatus("signed-in");
    return nextAccount;
  }

  async function signIn(email: string, password: string) {
    setStatus("loading");
    setError(null);
    try {
      await apiFetch("/api/auth/sign-in/email", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      return await finishAuthentication();
    } catch (cause) {
      setStatus("signed-out");
      throw cause;
    }
  }

  async function signUp(input: SignUpInput) {
    setStatus("loading");
    setError(null);
    try {
      await apiFetch("/api/auth/sign-up/email", {
        method: "POST",
        body: JSON.stringify(input),
      });
      return await finishAuthentication();
    } catch (cause) {
      setStatus("signed-out");
      throw cause;
    }
  }

  async function signOut() {
    if (token) await apiFetch("/api/auth/sign-out", { method: "POST" }, token);
    setToken(null);
    setAccount(null);
    setStatus("signed-out");
  }

  async function refreshAccount() {
    if (!token) throw new Error("Sign in to refresh your account.");
    const fresh = await readAccount(token);
    setAccount(fresh);
    return fresh;
  }

  return <AuthContext.Provider value={{ status, account, token, error, signIn, signUp, signOut, refreshAccount }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider.");
  return value;
}

export function dashboardPath(role: AccountRole): string {
  return `/dashboard/${role}`;
}
