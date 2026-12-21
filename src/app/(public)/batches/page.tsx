import { Suspense } from 'react';
import { BatchBrowser } from '@/components/batches/BatchBrowser';

export const metadata = { title: 'Harvest Batches' };
export default function BatchesPage() {
  return (
    <div className="container-page space-y-6 py-10">
      <header className="space-y-2"><h1 className="text-h1 font-bold">Harvest batches</h1><p className="max-w-2xl text-muted-foreground">Open pre-orders from verified farmers. Search by crop, filter by category or district, and sort by price or harvest date.</p></header>
      <Suspense fallback={null}><BatchBrowser /></Suspense>
    </div>
  );
}
