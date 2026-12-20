'use client';

import { TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** A recoverable failure (network, server). Never shows stack traces; offers Retry. */
export function ErrorState({ title = 'Something went wrong', message, onRetry }: { title?: string; message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface px-6 py-12 text-center shadow-card">
      <span className="grid size-12 place-items-center rounded-full bg-red-50 text-destructive"><TriangleAlert aria-hidden className="size-6" /></span>
      <h3 className="text-h3 font-semibold">{title}</h3>
      <p className="max-w-md text-muted-foreground">{message}</p>
      {onRetry ? <Button variant="outline" onClick={onRetry}>Try again</Button> : null}
    </div>
  );
}
