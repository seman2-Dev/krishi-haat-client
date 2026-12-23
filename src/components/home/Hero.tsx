'use client';

import { motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowDownRight, MapPin, Sprout } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Hero() {
  const reduce = useReducedMotion();
  const fade = (delay: number) => (reduce ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, delay } });
  return (
    <section className="relative overflow-hidden bg-forest-900 text-cream-50">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-48 size-[34rem] rounded-full border border-cream-50/10" />
      <div aria-hidden className="pointer-events-none absolute -right-12 -top-28 size-[25rem] rounded-full border border-cream-50/10" />
      <div className="container-page relative grid items-center gap-12 py-14 sm:py-20 lg:min-h-[39rem] lg:grid-cols-[1fr_0.9fr] lg:py-24">
        <div className="relative z-10">
          <motion.p {...fade(0)} className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-citrus-300"><span className="h-px w-8 bg-orange-500" />A closer kind of marketplace</motion.p>
          <motion.h1 {...fade(0.08)} className="max-w-2xl text-display font-semibold leading-[1.02] text-cream-50">Fresh harvests: meet your food <span className="block font-light italic text-citrus-300">before it’s food.</span></motion.h1>
          <motion.p {...fade(0.16)} className="mt-5 max-w-xl text-lg leading-relaxed text-cream-200">Walk the orchard. Know the grower. Reserve Bangladesh’s next harvest while it’s still on the branch.</motion.p>
          <motion.div {...fade(0.24)} className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/batches">Browse Harvests</Link></Button>
            <Button asChild size="lg" variant="outline" className="border-cream-50/30 bg-transparent text-cream-50 hover:bg-cream-50/10"><Link href="/register">Sell Your Harvest <ArrowDownRight aria-hidden /></Link></Button>
          </motion.div>
          <motion.div {...fade(0.3)} className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-cream-50/15 pt-5 text-sm text-cream-200">
            <span className="flex items-center gap-2"><Sprout aria-hidden className="size-4 text-citrus-300" /> Grown by verified operators</span>
            <span className="flex items-center gap-2"><MapPin aria-hidden className="size-4 text-citrus-300" /> Harvests across Bangladesh</span>
          </motion.div>
        </div>
        <motion.div {...fade(0.2)} className="relative mx-auto w-full max-w-[27rem] lg:mr-4">
          <div aria-hidden className="absolute -inset-3 translate-x-3 translate-y-3 rounded-[1.8rem] border border-olive-300/40" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-olive-800 shadow-pop">
            <Image src="/mango-grower.webp" alt="A man holding ripe mangoes in a leafy orchard in Bangladesh" fill priority sizes="(max-width: 1024px) 90vw, 38vw" className="object-cover object-[50%_48%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-900/85 via-transparent to-forest-900/10" />
            <span className="absolute left-4 top-4 rounded-full border border-white/50 bg-cream-50/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.17em] text-forest-900 shadow-card">A field note · 01</span>
            <div className="absolute bottom-0 left-0 right-0 p-5 text-cream-50 sm:p-7">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-citrus-300">Bangladesh · Mango season</p>
              <p className="mt-2 max-w-xs font-display text-2xl font-medium leading-tight sm:text-3xl">Some things are better when you know where they began.</p>
              <p className="mt-4 text-[11px] text-cream-200">Photo by Sabbir Bhuiyan · Unsplash</p>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-5 hidden size-24 rotate-[-9deg] items-center justify-center rounded-full border border-cream-50/30 bg-orange-500 text-center text-[10px] font-bold uppercase leading-tight tracking-[.12em] text-white shadow-pop sm:flex">Grown<br />with care<br />in BD</div>
        </motion.div>
      </div>
    </section>
  );
}
