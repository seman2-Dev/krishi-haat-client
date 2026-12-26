"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { dashboardPath, useAuth } from "../lib/auth-context";
import { errorMessage } from "../lib/api";
import { useToast } from "./toast-context";

const roleName = { user: "Buyer", operator: "Operator", admin: "Admin" } as const;

export function ClientSiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { account, status, signOut } = useAuth();
  const notify = useToast();
  const [logoutError, setLogoutError] = useState("");

  async function logout() {
    try {
      await signOut();
      notify("You’re signed out.");
      router.push("/");
      router.refresh();
    } catch (error) {
      const text = errorMessage(error);
      setLogoutError(text);
      notify(text, true);
    }
  }

  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  const navLink = (href: string, text: string) => (
    <Link href={href} aria-current={isActive(href) ? "page" : undefined}>{text}</Link>
  );

  return <>
    <div className="announcement"><span>THE HARVEST IS BETTER WHEN IT’S SHARED</span><span>Grown here, for here · Bangladesh</span></div>
    <header className="site-header">
      <div className="header-main wrap">
        <Link className="brand" href="/" aria-label="KrishiHaat home"><span className="brand-mark"><svg viewBox="0 0 40 40" aria-hidden="true"><path className="brand-basket-handle" d="M10 21c1-8 4.5-12 10-12s9 4 10 12"/><circle className="brand-fruit-berry" cx="13" cy="16" r="4.2"/><circle className="brand-fruit-orange" cx="22" cy="14.5" r="5.3"/><path className="brand-leaf" d="M23 9c3.3-5 7.2-4.8 9.2-3.8-.5 4.1-3.1 6.3-8.1 6.1Z"/><path className="brand-carrot" d="M28 14c3.1.2 4.3 2.2 3.4 4.7l-4.1 5-1.5-6.2c-.5-2 0-3.3 2.2-3.5Z"/><path className="brand-basket" d="M6.5 20.5h27l-3.2 12H9.7l-3.2-12Z"/><path className="brand-basket-lines" d="M12 22.5 14 30m6-7.5V30m6-7.5L24 30M8.5 26.5h23"/></svg></span><span className="brand-type">Krishi<span>Haat</span><small>FROM OUR FIELDS, WITH CARE</small></span></Link>
        <form action="/batches" className="header-search"><label className="sr-only" htmlFor="site-search">Search this season’s harvest</label><input id="site-search" name="search" placeholder="Find mangoes, growers, good things…"/><button aria-label="Search">⌕</button></form>
        <div className="header-actions">
          <Link className="nav-cart" href="/batches" aria-label="Browse harvest" title="Browse harvest"><CartIcon/></Link>
          {status === "signed-in" && account ? <details className="header-account">
            <summary className="header-account-trigger" aria-label={`Open ${account.name}'s account menu`}>
              <span className="header-account-avatar">{account.image ? <Image src={account.image} alt="" width={36} height={36} unoptimized/> : account.name.slice(0, 1).toUpperCase()}</span>
              <span>{account.name}<small>{roleName[account.role]}</small></span>
            </summary>
            <div className="header-account-menu">
              <b>{account.name}</b><span className="role-badge">{roleName[account.role]}</span>
              <Link href={dashboardPath(account.role)}>Dashboard</Link>
              <Link href="/dashboard/profile">Profile</Link>
              <button type="button" onClick={() => void logout()}>Log out</button>
              {logoutError && <small role="alert">{logoutError}</small>}
            </div>
          </details> : status === "loading" ? <span className="header-auth-status" role="status">Checking account…</span> : status === "error" ? <span className="header-auth-status" role="alert">Account status unavailable</span> : <>
            {navLink("/login", "Log in")}
            <Link className="button button-dark button-small" href="/register">Join the harvest <span>↗</span></Link>
          </>}
        </div>
        <details className="mobile-nav"><summary aria-label="Open navigation"><span></span><span></span><span></span></summary><nav>{navLink("/", "Home")}<Link className="mobile-shop-link" href="/batches"><BasketIcon/>Harvest market</Link>{navLink("/about", "Our story")}{navLink("/assistant", "Harvest desk")}{status === "signed-in" && account ? <><Link href={dashboardPath(account.role)}>Dashboard</Link><Link href="/dashboard/profile">Profile</Link><button type="button" onClick={() => void logout()}>Log out</button></> : <>{navLink("/login", "Log in")}{navLink("/register", "Register")}</>}</nav></details>
      </div>
      <nav className="main-nav wrap" aria-label="Main navigation"><div className="nav-links">{navLink("/", "Home")}<Link className="nav-shop-link" href="/batches" aria-current={isActive("/batches") ? "page" : undefined}><BasketIcon/>The harvest market <span>↗</span></Link>{navLink("/about", "Our story")}<Link href="/assistant" aria-current={isActive("/assistant") ? "page" : undefined}>Harvest desk <span className="nav-new">ASK US</span></Link></div><Link className="nav-season" href="/batches">Now gathering · Summer ’26 <span>↗</span></Link></nav>
    </header>
  </>;
}

function BasketIcon() {
  return <svg className="basket-icon" viewBox="0 0 24 24" aria-hidden="true"><path className="basket-fruit" d="M15.7 8.8c-2.2-.3-3-2.1-2.4-4.3 2.6.3 3.7 1.7 3.3 3.7 1.1-1.7 2.6-2 3.8-1.7-.5 2.4-2 3.3-4.7 2.3Z"/><path d="M4 11h16l-1.5 9.5h-13L4 11Z"/><path d="m7.5 11 4.5-7 4.5 7M8.3 13.5l.7 4.5m3-4.5v4.5m3-4.5-.7 4.5"/></svg>;
}

function CartIcon() {
  return <svg className="cart-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.8 4h2.1l2.2 11.2a2.1 2.1 0 0 0 2.1 1.7h7.6a2.1 2.1 0 0 0 2-1.5L21 8H6"/><path d="M7 8h13l-2.1 7H8.4L7 8Z"/><circle cx="9.5" cy="20" r="1.25"/><circle cx="17" cy="20" r="1.25"/></svg>;
}
