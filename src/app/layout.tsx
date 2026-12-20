import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/source-sans-3';
import './globals.css';
import { AuthProvider } from '@/components/auth/AuthProvider';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: { default: 'KrishiHaat - Farm-to-Home Harvest Pre-Orders', template: '%s | KrishiHaat' },
  description: 'Pre-order fresh harvests directly from verified farmers across Bangladesh.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#1f5130' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
