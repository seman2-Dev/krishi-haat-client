'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { STATUS_MAPS, type StatusKind } from '@/lib/constants/status';
import { Hero } from '@/components/home/Hero';
import { HarvestCollections } from '@/components/home/HarvestCollections';
import { LatestBatches } from '@/components/home/LatestBatches';

export function StyleguideView() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <Hero />
      <main id="main" className="container-page flex-1 space-y-10 py-10">
        <header className="border-b border-cream-300 pb-5"><p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[.18em] text-olive-700">Visual preview · Field Ledger</p><h1 className="text-display font-semibold">KrishiHaat <span className="italic text-forest-600">design system</span></h1><p className="mt-2 max-w-2xl text-muted-foreground">An editorial harvest journal with a practical, accessible market at its center.</p></header>
        <section aria-labelledby="sg-palette" className="space-y-3"><h2 id="sg-palette" className="text-h2 font-semibold">Palette</h2><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{[
          ['Night grove', 'bg-forest-900', '#0e3019'], ['Forest', 'bg-forest-700', '#1b5530'], ['Paper', 'bg-cream-50', '#fbf8ef'], ['Grain', 'bg-cream-100', '#f8f2e4'], ['Citrus', 'bg-citrus-300', '#d5e66a'], ['Clay', 'bg-orange-700', '#a8480a'],
        ].map(([name, color, hex]) => <div key={name} className="overflow-hidden rounded-xl border border-cream-200 bg-surface"><div className={`h-14 ${color}`} /><div className="p-3"><p className="text-sm font-semibold">{name}</p><p className="font-mono text-[10px] text-muted-foreground">{hex}</p></div></div>)}</div></section>
        <section aria-labelledby="sg-photography" className="space-y-4"><div><p className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-[.18em] text-olive-700">Photo direction</p><h2 id="sg-photography" className="text-h2 font-semibold">The harvest, in its own light.</h2></div><HarvestCollections /></section>
        <section aria-labelledby="latest-h"><LatestBatches /></section>
        <section aria-labelledby="sg-buttons" className="space-y-3">
          <h2 id="sg-buttons" className="text-h2 font-semibold">Buttons</h2>
          <div className="flex flex-wrap gap-3">
            {(['primary', 'accent', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const).map((v) => <Button key={v} variant={v}>{v}</Button>)}
            <Button loading>Loading</Button><Button disabled>Disabled</Button>
          </div>
        </section>
        <section aria-labelledby="sg-badges" className="space-y-3">
          <h2 id="sg-badges" className="text-h2 font-semibold">Status badges</h2>
          {(Object.keys(STATUS_MAPS) as StatusKind[]).map((k) => (
            <div key={k} className="flex flex-wrap items-center gap-2"><span className="w-28 text-sm font-semibold">{k}</span>{Object.keys(STATUS_MAPS[k]).map((v) => <StatusBadge key={v} kind={k} value={v} />)}</div>
          ))}
        </section>
        <section aria-labelledby="sg-cards" className="space-y-3">
          <h2 id="sg-cards" className="text-h2 font-semibold">Cards, skeleton, states</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Card><CardHeader><CardTitle>Card title</CardTitle><CardDescription>Supporting description text.</CardDescription></CardHeader><CardContent>Body content.</CardContent></Card>
            <Card><CardContent className="space-y-3 pt-5"><Skeleton className="h-6 w-2/3" /><Skeleton className="h-24 w-full" /></CardContent></Card>
            <EmptyState title="Nothing here yet" description="Empty-state copy explains what to do next." />
          </div>
          <ErrorState message="The server could not be reached." onRetry={() => toast.error('Retry clicked')} />
        </section>
        <section aria-labelledby="sg-dialog" className="space-y-3">
          <h2 id="sg-dialog" className="text-h2 font-semibold">Dialog and toast</h2>
          <div className="flex gap-3">
            <Button variant="destructive" onClick={() => setOpen(true)}>Open confirm dialog</Button>
            <Button variant="outline" onClick={() => toast.success('Saved successfully')}>Show toast</Button>
          </div>
          <ConfirmDialog open={open} onOpenChange={setOpen} title="Delete this item?" description="This cannot be undone." confirmLabel="Delete" destructive onConfirm={() => setOpen(false)} />
        </section>
      </main>
      <Footer />
    </div>
  );
}
