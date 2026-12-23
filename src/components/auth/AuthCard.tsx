import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="container-page grid place-items-center py-10 sm:py-14">
      <Card className="w-full max-w-5xl overflow-hidden border-cream-200 shadow-pop lg:grid lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden min-h-[36rem] overflow-hidden bg-forest-900 text-cream-50 lg:block">
          <Image src="/mango-grower.webp" alt="A man holding ripe mangoes among leafy branches in Bangladesh" fill sizes="40vw" className="object-cover object-[50%_45%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900 via-forest-900/35 to-forest-900/15" />
          <div className="absolute left-8 top-8 flex items-center gap-2 rounded-full border border-white/30 bg-forest-900/35 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] backdrop-blur"><MapPin aria-hidden className="size-3.5 text-olive-300" /> Bangladesh, in season</div>
          <div className="absolute bottom-8 left-8 right-8">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-olive-300">A more personal food chain</p>
            <p className="mt-3 max-w-sm font-display text-4xl font-medium leading-tight">The next harvest has a story. Be part of it.</p>
            <Link href="/about" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cream-50 underline decoration-olive-300 underline-offset-4 hover:text-olive-300">Meet KrishiHaat <ArrowUpRight aria-hidden className="size-4" /></Link>
          </div>
        </aside>
        <CardContent className="space-y-5 p-6 pt-6 sm:p-9 lg:p-10">
          <div className="space-y-1">
            <h1 className="text-h1 font-bold">{title}</h1>
            <p className="text-muted-foreground">{subtitle}</p>
          </div>
          {children}
          {footer ? <div className="border-t border-border pt-4 text-center text-sm text-muted-foreground">{footer}</div> : null}
        </CardContent>
      </Card>
    </div>
  );
}
