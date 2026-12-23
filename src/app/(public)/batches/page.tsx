import { Suspense } from 'react';
import { BatchBrowser } from '@/components/batches/BatchBrowser';
import { Reveal } from '@/components/common/Reveal';

export const metadata = { title: 'Harvest Batches' };
export default function BatchesPage() {
  return (
    <div className="container-page space-y-7 py-12 sm:py-16">
      <Reveal><header className="max-w-3xl space-y-3"><p className="text-xs font-bold uppercase tracking-[.16em] text-olive-700">Know your grower</p><h1 className="text-display font-semibold">Harvest, <span className="italic text-forest-600">on its way.</span></h1><p className="max-w-2xl text-lg text-muted-foreground">Open pre-orders from verified farmers. Search by crop, filter by category or district, and sort by price or harvest date.</p></header></Reveal>
      <Suspense fallback={null}><BatchBrowser /></Suspense>
    </div>
  );
}
