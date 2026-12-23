import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/common/Reveal';

export const metadata = { title: 'About' };
export default function AboutPage() {
  return (
    <div className="container-page max-w-3xl space-y-8 py-12">
      <Reveal><header className="space-y-3"><p className="text-xs font-bold uppercase tracking-[.16em] text-olive-700">Closer to the source</p><h1 className="text-display font-semibold">About <span className="italic text-forest-600">KrishiHaat</span></h1><p className="text-lg text-muted-foreground">KrishiHaat is a farm-to-home pre-order marketplace. Farmers announce a harvest in advance; buyers reserve the quantity they want and pay securely online.</p></header></Reveal>
      <Reveal delay={0.08}><section className="space-y-2 border-l-2 border-orange-500 pl-5"><h2 className="text-h2 font-semibold">Why pre-orders?</h2><p>Farmers know how much to harvest and can plan logistics, and buyers get produce picked specifically for them instead of days old stock from a long supply chain.</p></section></Reveal>
      <Reveal delay={0.16}><section className="space-y-2 border-l-2 border-olive-300 pl-5"><h2 className="text-h2 font-semibold">Verified farmers</h2><p>Farmers register as operators and our admin team verifies each account before they can list new batches.</p></section></Reveal>
      <Reveal delay={0.24}><section className="space-y-2 border-l-2 border-forest-500 pl-5"><h2 className="text-h2 font-semibold">How you pay</h2><p>Payments are processed by a licensed gateway. Orders are confirmed only after the server has verified the payment, so a returned page alone never counts as proof of payment.</p></section></Reveal>
      <Reveal delay={0.3}><div className="flex flex-wrap gap-3"><Button asChild><Link href="/batches">Browse harvest batches</Link></Button><Button asChild variant="outline"><Link href="/register">Create an account</Link></Button></div></Reveal>
    </div>
  );
}
