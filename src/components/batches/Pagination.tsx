import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pageWindow } from '@/lib/api/batchQuery';

export function Pagination({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (p: number) => void }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-2">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft aria-hidden />Previous</Button>
      {pageWindow(page, totalPages).map((p, i) => p === null
        ? <span key={`gap-${i}`} aria-hidden className="px-1 text-muted-foreground">…</span>
        : <Button key={p} size="sm" variant={p === page ? 'primary' : 'outline'} aria-current={p === page ? 'page' : undefined} aria-label={`Page ${p}`} onClick={() => onPage(p)}>{p}</Button>)}
      <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>Next<ChevronRight aria-hidden /></Button>
    </nav>
  );
}
