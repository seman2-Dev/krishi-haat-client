import { Sprout } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function EmptyState({ title, description, action, icon, className }: { title: string; description?: string; action?: ReactNode; icon?: ReactNode; className?: string }) {
  return (
    <div role="status" className={cn('flex flex-col items-center gap-3 rounded-2xl border border-dashed border-olive-300 bg-olive-50/70 px-6 py-12 text-center', className)}>
      <span className="grid size-12 place-items-center rounded-2xl bg-citrus-100 text-forest-900">{icon ?? <Sprout aria-hidden className="size-6" />}</span>
      <h3 className="text-h3 font-semibold">{title}</h3>
      {description ? <p className="max-w-md text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
