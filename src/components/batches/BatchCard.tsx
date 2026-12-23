'use client';

import { motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import { ArrowUpRight, CalendarDays, MapPin, Sprout } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { formatBdt, formatDhakaDate, formatKg } from '@/lib/format';
import type { Batch } from '@/lib/schemas/batch';
import { BatchImage } from './BatchImage';

/** Equal-height card: the body grows (flex-1) so footers align across a grid row. */
export function BatchCard({ batch: b }: { batch: Batch }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className="h-full" {...(reduce ? {} : { initial: { opacity: 0, y: 14 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-40px' }, whileHover: { y: -4 }, transition: { duration: 0.3 } })}>
    <Card className="flex h-full flex-col overflow-hidden" data-testid="batch-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-100">
        <BatchImage src={b.image} alt={b.title} className="size-full object-cover" />
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge tone="olive">{b.category}</Badge>
          {b.isSoldOut ? <Badge tone="danger">Sold Out</Badge> : null}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <div className="flex-1 space-y-2">
          <h3 className="line-clamp-2 text-h3 font-semibold leading-tight">{b.title}</h3>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Sprout aria-hidden className="size-4 shrink-0" /><span className="truncate">{b.farmName} · {b.cropName}</span></p>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin aria-hidden className="size-4 shrink-0" />{b.district}</p>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><CalendarDays aria-hidden className="size-4 shrink-0" />Harvest {formatDhakaDate(b.harvestDate)}</p>
        </div>
        <div className="flex items-end justify-between border-t border-cream-200 pt-4">
          <div><p className="font-display text-[1.35rem] font-semibold text-primary">{formatBdt(b.pricePerKg)}<span className="font-sans text-sm font-medium text-muted-foreground"> /kg</span></p><p className="text-sm text-muted-foreground">{b.isSoldOut ? 'No stock left' : `${formatKg(b.availableKg)} available`}</p></div>
          <Link href={`/batches/${encodeURIComponent(b.id)}`} className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover" aria-label={`View details: ${b.title}`}>Details <ArrowUpRight aria-hidden className="size-4" /></Link>
        </div>
      </div>
    </Card>
    </motion.div>
  );
}

export function BatchCardSkeleton() {
  return <Card className="h-[26rem] animate-pulse overflow-hidden" aria-hidden><div className="aspect-[4/3] bg-cream-200" /><div className="space-y-3 p-5"><div className="h-5 w-3/4 rounded bg-cream-200" /><div className="h-4 w-1/2 rounded bg-cream-200" /><div className="h-4 w-2/3 rounded bg-cream-200" /></div></Card>;
}
