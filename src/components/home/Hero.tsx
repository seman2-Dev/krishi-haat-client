'use client';

import { motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function Hero() {
  const reduce = useReducedMotion();
  const fade = (delay: number) => (reduce ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, delay } });
  return (
    <section className="bg-gradient-to-b from-cream-100 to-background">
      <div className="container-page grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <motion.p {...fade(0)} className="mb-3 text-sm font-bold uppercase tracking-wide text-accent">Farm-to-home pre-orders</motion.p>
          <motion.h1 {...fade(0.08)} className="max-w-2xl text-display font-bold">Fresh harvests, pre-ordered from the farmers who grow them.</motion.h1>
          <motion.p {...fade(0.16)} className="mt-4 max-w-xl text-lg text-muted-foreground">Reserve mangoes, rice, fish, honey and more straight from verified farmers across Bangladesh, before the harvest even happens.</motion.p>
          <motion.div {...fade(0.24)} className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/batches">Browse Harvests</Link></Button>
            <Button asChild size="lg" variant="outline"><Link href="/register">Sell Your Harvest</Link></Button>
          </motion.div>
        </div>
        <motion.div {...fade(0.2)} aria-hidden className="hidden lg:block">
          <svg viewBox="0 0 320 240" className="w-full"><rect width="320" height="240" rx="24" fill="#f3efe2" /><circle cx="250" cy="60" r="30" fill="#f4a24c" /><path d="M0 160 Q80 125 160 152 T320 140 V240 H0Z" fill="#a9c490" /><path d="M0 190 Q90 160 170 182 T320 170 V240 H0Z" fill="#2d7a46" /><g stroke="#1f5130" strokeWidth="4" strokeLinecap="round"><path d="M70 215v-28" /><path d="M130 220v-24" /><path d="M200 218v-26" /><path d="M260 212v-24" /></g><g fill="#0e3019"><path d="M70 187c0-10 7-15 17-15 0 10-7 15-17 15Z" /><path d="M130 196c0-9 6-13 15-13 0 9-6 13-15 13Z" /><path d="M200 192c0-9 6-13 15-13 0 9-6 13-15 13Z" /><path d="M260 188c0-9 6-13 15-13 0 9-6 13-15 13Z" /></g></svg>
        </motion.div>
      </div>
    </section>
  );
}
