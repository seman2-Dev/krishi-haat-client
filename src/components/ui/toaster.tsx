'use client';

import { Toaster as Sonner } from 'sonner';

/** Single toast host (no browser alerts anywhere; the lint rule `no-alert` enforces it). */
export function Toaster() {
  return (
    <Sonner
      position="top-right"
      richColors={false}
      closeButton
      toastOptions={{ classNames: { toast: '!rounded-md !border !border-border !bg-surface !text-foreground !shadow-pop', description: '!text-muted-foreground' } }}
    />
  );
}
