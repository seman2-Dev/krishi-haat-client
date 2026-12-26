"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AccountRole, dashboardPath, useAuth } from "../lib/auth-context";
import { apiFetch, errorMessage } from "../lib/api";
import { DISTRICTS } from "../lib/districts";
import { useToast } from "./toast-context";

function safeNextPath(): string | null {
  const value = new URLSearchParams(window.location.search).get("next");
  return value?.startsWith("/") && !value.startsWith("//") ? value : null;
}

function destination(role: AccountRole): string {
  return safeNextPath() ?? dashboardPath(role);
}

export function LoginForm() {
  const router = useRouter();
  const { signIn } = useAuth();
  const notify = useToast();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      const account = await signIn(String(form.get("email")), String(form.get("password")));
      notify("You’re signed in. Welcome back.");
      router.replace(destination(account.role));
      router.refresh();
    } catch (error) {
      const text = errorMessage(error);
      setMessage(text);
      notify(text, true);
    } finally {
      setBusy(false);
    }
  }

  async function googleLogin() {
    setBusy(true);
    setMessage("");
    try {
      const response = await apiFetch<{ url?: string }>("/api/auth/sign-in/social", {
        method: "POST",
        body: JSON.stringify({ provider: "google", callbackURL: `${window.location.origin}/dashboard` }),
      });
      if (!response.url) throw new Error("The server did not provide a Google sign-in link.");
      window.location.assign(response.url);
    } catch (error) {
      setMessage(errorMessage(error));
      setBusy(false);
    }
  }

  return <form onSubmit={submit} className="form-fields">
    <label>Email address<input required type="email" name="email" placeholder="you@example.com" autoComplete="email"/></label>
    <label>Password<input required type="password" name="password" placeholder="Your password" autoComplete="current-password"/></label>
    {message && <p className="form-feedback" role="alert">{message}</p>}
    <button className="button button-dark" type="submit" disabled={busy}>{busy ? "Signing in…" : "Log in"} <span>↗</span></button>
    <div className="auth-divider"><span>OR</span></div>
    <button className="button button-outline" type="button" onClick={() => void googleLogin()} disabled={busy}>Continue with Google</button>
    <p className="auth-switch">New to KrishiHaat? <Link href="/register">Create an account ↗</Link></p>
  </form>;
}

export function RegisterForm() {
  const router = useRouter();
  const { signUp } = useAuth();
  const notify = useToast();
  const [role, setRole] = useState<"user" | "operator">("user");
  const [message, setMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setPasswordError("Use at least 6 characters, including one uppercase and one lowercase letter.");
      return;
    }
    setPasswordError("");
    setMessage("");
    setBusy(true);
    try {
      const account = await signUp({
        name: String(form.get("name") ?? "").trim(),
        email: String(form.get("email") ?? "").trim(),
        password,
        phone: String(form.get("phone") ?? "").trim(),
        district: String(form.get("district") ?? ""),
        role,
        ...(role === "operator" ? { farmName: String(form.get("farmName") ?? "").trim() } : {}),
      });
      notify("Your KrishiHaat account has been created.");
      router.replace(destination(account.role));
      router.refresh();
    } catch (error) {
      const text = errorMessage(error);
      setMessage(text);
      notify(text, true);
    } finally {
      setBusy(false);
    }
  }

  return <form onSubmit={submit} className="form-fields">
    <label>Your name<input required minLength={2} maxLength={80} name="name" placeholder="Full name" autoComplete="name"/></label>
    <label>Email address<input required type="email" name="email" placeholder="you@example.com" autoComplete="email"/></label>
    <label>Phone number<input required type="tel" name="phone" placeholder="01XXXXXXXXX" autoComplete="tel" pattern="(\+?88)?01[3-9][0-9]{8}" title="Enter a valid Bangladesh mobile number."/></label>
    <label>District<select required name="district" defaultValue=""><option value="" disabled>Select your district</option>{DISTRICTS.map((district) => <option key={district}>{district}</option>)}</select></label>
    <label>I’m here as<select name="role" value={role} onChange={(event) => setRole(event.target.value as "user" | "operator")}><option value="user">Buyer</option><option value="operator">Grower / operator</option></select></label>
    {role === "operator" && <label>Farm / group name<input required minLength={2} maxLength={100} name="farmName" placeholder="Your farm or growers' group" autoComplete="organization"/></label>}
    <label>Create a password<input required type="password" name="password" minLength={6} maxLength={128} placeholder="At least 6 characters" autoComplete="new-password" aria-describedby={passwordError ? "register-password-error" : undefined}/></label>
    {passwordError && <small className="field-error" id="register-password-error">{passwordError}</small>}
    {message && <p className="form-feedback" role="alert">{message}</p>}
    <button className="button button-dark" type="submit" disabled={busy}>{busy ? "Creating account…" : "Create account"} <span>↗</span></button>
    <p className="form-note">New grower accounts need admin verification before listing harvests.</p>
    <p className="auth-switch">Already part of the harvest? <Link href="/login">Log in ↗</Link></p>
  </form>;
}
