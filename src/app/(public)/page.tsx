import Link from 'next/link';
import { CreditCard, Scale, ShieldCheck, Sprout, Truck } from 'lucide-react';
import { Hero } from '@/components/home/Hero';
import { LatestBatches } from '@/components/home/LatestBatches';
import { Card, CardContent } from '@/components/ui/card';
import { CROP_CATEGORIES } from '@/lib/constants/geo';

const STEPS = [
  { icon: Sprout, title: 'Choose a Harvest', text: 'Browse open batches from verified farmers and compare price, district and harvest date.' },
  { icon: Scale, title: 'Pre-order in kg', text: 'Pick the quantity you need, within the farmer\'s minimum order and the stock still available.' },
  { icon: CreditCard, title: 'Pay Securely', text: 'Pay online through the payment gateway. Your order is confirmed only after the server verifies the payment.' },
  { icon: Truck, title: 'Get It Delivered After Harvest', text: 'The farmer harvests on the planned day and dispatches your order straight to you.' },
];

export default function HomePage() {
  return (
    <>
      <Hero />
      <LatestBatches />
      <section aria-labelledby="how-h" className="bg-cream-100 py-14">
        <div className="container-page space-y-8">
          <h2 id="how-h" className="text-h2 font-bold">How it works</h2>
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title}><Card className="h-full"><CardContent className="space-y-3 p-6 pt-6"><span className="grid size-11 place-items-center rounded-full bg-secondary text-forest-800"><s.icon aria-hidden className="size-5" /></span><h3 className="text-h3 font-semibold">{i + 1}. {s.title}</h3><p className="text-muted-foreground">{s.text}</p></CardContent></Card></li>
            ))}
          </ol>
        </div>
      </section>
      <section aria-labelledby="cats-h" className="container-page space-y-6 py-14">
        <div className="flex items-start gap-3"><ShieldCheck aria-hidden className="mt-1 size-6 text-primary" /><div><h2 id="cats-h" className="text-h2 font-bold">Shop by category</h2><p className="text-muted-foreground">Every farmer on KrishiHaat is verified by our team before they can list a harvest.</p></div></div>
        <ul className="flex flex-wrap gap-3">
          {CROP_CATEGORIES.map((c) => <li key={c}><Link href={`/batches?category=${encodeURIComponent(c)}`} className="inline-block rounded-full border border-border bg-surface px-5 py-2.5 font-semibold hover:bg-secondary">{c}</Link></li>)}
        </ul>
      </section>
    </>
  );
}
