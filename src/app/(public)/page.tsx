import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <section className="container-page py-16 sm:py-24">
      <p className="mb-3 text-sm font-bold uppercase tracking-wide text-accent">Farm-to-home pre-orders</p>
      <h1 className="max-w-2xl text-display font-bold">Fresh harvests, pre-ordered from the farmers who grow them.</h1>
      <p className="mt-4 max-w-xl text-lg text-muted-foreground">KrishiHaat connects buyers with verified farmers across Bangladesh. The full landing page (banner, featured batches, how it works) is built in a later roadmap phase.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg"><Link href="/batches">Browse harvest batches</Link></Button>
        <Button asChild size="lg" variant="outline"><Link href="/about">About KrishiHaat</Link></Button>
      </div>
    </section>
  );
}
