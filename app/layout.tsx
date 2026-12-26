import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { SiteFooter, SiteHeader } from "./components/site-shell";
import { ClientSiteHeader } from "./components/client-site-header";
import { WelcomePopup } from "./components/welcome-popup";
import { SeasonalAtmosphere } from "./components/seasonal-atmosphere";
import { SupportAgent } from "./components/support-agent";
import { AuthProvider } from "./lib/auth-context";
import { ToastProvider } from "./components/toast-context";

export const metadata: Metadata = {
  title: { default: "KrishiHaat — Good food has a way home", template: "%s · KrishiHaat" },
  description: "Meet the people and places behind Bangladesh’s next harvest. Pre-order fresh produce directly from verified growers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
      </head>
      <body className="min-h-full flex flex-col"><AuthProvider><ToastProvider><a className="skip-link" href="#main">Skip to content</a><SeasonalAtmosphere /><Suspense fallback={<SiteHeader/>}><ClientSiteHeader /></Suspense>{children}<SiteFooter /><WelcomePopup /><SupportAgent /></ToastProvider></AuthProvider></body>
    </html>
  );
}
