import Link from 'next/link';
import { ArrowUpRight, CreditCard, Leaf, Scale, ShieldCheck, Sprout, Truck } from 'lucide-react';
import { Hero } from '@/components/home/Hero';
import { LatestBatches } from '@/components/home/LatestBatches';
import { HarvestCollections } from '@/components/home/HarvestCollections';
import { Reveal } from '@/components/common/Reveal';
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
      <section aria-labelledby="field-series-heading" className="overflow-hidden bg-cream-100/70 py-16 sm:py-20">
        <div className="container-page space-y-8">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-olive-700">A visual harvest diary</p><h2 id="field-series-heading" className="text-h2 font-semibold">Three ways to <span className="italic">eat with the seasons.</span></h2></div>
            <Link href="/batches" className="text-sm font-bold text-forest-800 underline decoration-olive-300 decoration-2 underline-offset-4 hover:text-forest-600">Explore all harvests</Link>
          </header>
          <HarvestCollections />
        </div>
      </section>
      <section aria-labelledby="how-h" className="border-y border-cream-200 bg-cream-100/75 py-16 sm:py-20">
        <div className="container-page space-y-9">
          <Reveal className="max-w-2xl"><p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-olive-700">From field to front door</p><h2 id="how-h" className="text-h2 font-semibold"><span className="sr-only">How it works: </span>A better harvest, shared simply.</h2><p className="mt-2 text-muted-foreground">A few thoughtful steps connect the people who grow food with the people who love it.</p></Reveal>
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title}><Reveal delay={i * 0.08} y={24}><Card className="group h-full transition-transform duration-300 hover:-translate-y-1"><CardContent className="space-y-4 p-6 pt-6"><div className="flex items-center justify-between"><span className="grid size-11 place-items-center rounded-2xl bg-secondary text-forest-800 transition-transform group-hover:rotate-[-5deg]"><s.icon aria-hidden className="size-5" /></span><span className="font-display text-3xl font-light text-olive-300">0{i + 1}</span></div><h3 className="text-h3 font-semibold">{s.title}</h3><p className="text-sm leading-relaxed text-muted-foreground">{s.text}</p></CardContent></Card></Reveal></li>
            ))}
          </ol>
        </div>
      </section>
      <section aria-labelledby="cats-h" className="relative overflow-hidden bg-olive-50 py-16 sm:py-20">
        <div aria-hidden className="absolute -right-12 -top-24 size-64 rounded-full border border-olive-300/50" />
        <div className="container-page relative space-y-8">
          <Reveal className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-xl"><p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-olive-700">What’s growing</p><h2 id="cats-h" className="text-h2 font-semibold"><span className="sr-only">Shop by category: </span>A little bit of everything, <span className="italic">straight from the source.</span></h2></div>
            <p className="flex max-w-xs items-center gap-2 text-sm text-muted-foreground"><ShieldCheck aria-hidden className="size-5 shrink-0 text-forest-700" />Every grower is verified by our team before listing.</p>
          </Reveal>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CROP_CATEGORIES.map((c, i) => <li key={c}><Reveal delay={i * 0.055}><Link href={`/batches?category=${encodeURIComponent(c)}`} className="group flex min-h-24 items-center justify-between rounded-xl border border-olive-300/60 bg-cream-50 p-5 transition-all hover:-translate-y-1 hover:border-forest-500 hover:shadow-card"><span className="flex items-center gap-4"><span className="grid size-11 place-items-center rounded-full bg-olive-100 text-forest-800"><Leaf aria-hidden className="size-5" /></span><span><span className="block text-[10px] font-bold uppercase tracking-[.14em] text-olive-700">Harvest group 0{i + 1}</span><span className="mt-0.5 block font-display text-lg font-semibold">{c}</span></span></span><ArrowUpRight aria-hidden className="size-5 text-olive-700 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" /></Link></Reveal></li>)}
          </ul>
        </div>
      </section>
    </>
  );
}
