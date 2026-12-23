'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const COLLECTIONS = [
  { category: 'Fruit', title: 'Orchard\nto table', note: 'The sweet side of the season', image: '/mangoes.webp', alt: 'Ripe mangoes with golden and red skin', position: 'center 55%' },
  { category: 'Vegetable', title: 'Picked\nat daybreak', note: 'Garden greens and good things', image: '/vegetables.webp', alt: 'A basket of just-harvested garden vegetables', position: 'center' },
  { category: 'Rice & Grain', title: 'Fields of\ngold', note: 'A little closer to the paddy', image: '/rice-field.webp', alt: 'Green rice terraces stretching across a rural landscape', position: 'center' },
] as const;

export function HarvestCollections() {
  const reduce = useReducedMotion();
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {COLLECTIONS.map((item, index) => (
        <motion.div key={item.category} initial={reduce ? false : { opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.55, delay: reduce ? 0 : index * 0.09 }}>
          <Link href={`/batches?category=${encodeURIComponent(item.category)}`} className={`group relative block overflow-hidden rounded-[1.35rem] bg-forest-800 shadow-card ${index === 1 ? 'md:mt-9' : index === 2 ? 'md:mt-4' : ''}`}>
            <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/4] md:aspect-[4/5]">
              <Image src={item.image} alt={item.alt} fill sizes="(max-width: 768px) 92vw, 31vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" style={{ objectPosition: item.position }} />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-900/95 via-forest-900/10 to-forest-900/15" />
              <span className="absolute left-4 top-4 rounded-full border border-white/40 bg-cream-50/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.17em] text-forest-900">Field series · 0{index + 2}</span>
              <span className="absolute bottom-5 left-5 right-5 text-cream-50 sm:bottom-6 sm:left-6 sm:right-6">
                <span className="block text-xs font-semibold uppercase tracking-[.14em] text-olive-300">{item.note}</span>
                <span className="mt-2 flex items-end justify-between gap-4"><span className="whitespace-pre-line font-display text-3xl font-medium leading-[.98] sm:text-4xl">{item.title}</span><span className="mb-1 grid size-10 shrink-0 place-items-center rounded-full bg-cream-50 text-forest-900 transition-transform group-hover:rotate-45"><ArrowUpRight aria-hidden className="size-5" /></span></span>
              </span>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
