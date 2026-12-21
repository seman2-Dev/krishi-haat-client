import * as React from 'react';
import { cn } from '@/lib/utils';

const base = 'h-11 w-full rounded-md border border-border bg-surface px-3 text-base text-foreground placeholder:text-ink-muted/80 disabled:opacity-60 aria-[invalid=true]:border-destructive';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...p }, ref) {
  return <input ref={ref} className={cn(base, className)} {...p} />;
});
export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className, children, ...p }, ref) {
  return <select ref={ref} className={cn(base, 'pr-8', className)} {...p}>{children}</select>;
});
export const Label = ({ className, ...p }: React.LabelHTMLAttributes<HTMLLabelElement>) => <label className={cn('mb-1.5 block text-sm font-semibold', className)} {...p} />;

/** Label + control + error, wired for assistive tech (aria-invalid / aria-describedby are set by the caller via `id`). */
export function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error ? <p id={`${id}-hint`} className="mt-1 text-sm text-muted-foreground">{hint}</p> : null}
      {error ? <p id={`${id}-error`} role="alert" className="mt-1 text-sm font-medium text-destructive">{error}</p> : null}
    </div>
  );
}
