import * as React from 'react';
import { cn } from '@/lib/utils';

const base = 'h-11 w-full rounded-lg border border-cream-300 bg-surface px-3 text-base text-foreground shadow-[0_1px_1px_rgb(27_42_32_/_0.03)] transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted/80 hover:border-olive-500 focus-visible:border-forest-500 focus-visible:shadow-[0_0_0_3px_rgb(47_125_71_/_0.12)] disabled:opacity-60 aria-[invalid=true]:border-destructive';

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
