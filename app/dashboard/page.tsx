"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { dashboardPath, useAuth } from "../lib/auth-context";

export default function DashboardRedirect() {
  const router = useRouter();
  const { account, status, error } = useAuth();
  useEffect(() => {
    if (status === "signed-in" && account) router.replace(dashboardPath(account.role));
    if (status === "signed-out") router.replace("/login");
  }, [account, router, status]);
  return <main id="main" className="dashboard-status wrap" aria-live="polite">{status === "error" ? `Unable to check your session: ${error}` : "Opening your field journal…"}</main>;
}
