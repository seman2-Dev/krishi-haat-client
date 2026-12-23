import type { Metadata } from "next";
import "./globals.css";
import { SiteFooter, SiteHeader } from "./components/site-shell";
import { WelcomePopup } from "./components/welcome-popup";
import { WaterDroplets } from "./components/water-droplets";
import { SupportAgent } from "./components/support-agent";

export const metadata: Metadata = {
  title: { default: "KrishiHaat — Good food has a way home", template: "%s · KrishiHaat" },
  description: "Meet the people and places behind Bangladesh’s next harvest. Pre-order fresh produce directly from verified growers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col"><a className="skip-link" href="#main">Skip to content</a><WaterDroplets /><SiteHeader />{children}<SiteFooter /><WelcomePopup /><SupportAgent /></body>
    </html>
  );
}
