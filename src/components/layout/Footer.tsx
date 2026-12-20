import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { CROP_CATEGORIES } from '@/lib/constants/geo';
import { CONTACT, QUICK_LINKS } from '@/lib/constants/nav';
import { Logo } from './Logo';
import { FacebookIcon, XIcon } from './SocialIcons';

export function Footer({ year = new Date().getFullYear() }: { year?: number }) {
  return (
    <footer className="mt-auto bg-forest-900 text-cream-100" data-testid="site-footer">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo inverted />
          <p className="max-w-xs text-sm text-cream-200">Fresh harvests, pre-ordered straight from verified farmers to your home.</p>
          <div className="flex gap-3 pt-1">
            <a href="https://x.com/" target="_blank" rel="noopener noreferrer" aria-label="KrishiHaat on X" className="grid size-10 place-items-center rounded-full bg-forest-800 hover:bg-forest-700"><XIcon className="size-4" /></a>
            <a href="https://facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="KrishiHaat on Facebook" className="grid size-10 place-items-center rounded-full bg-forest-800 hover:bg-forest-700"><FacebookIcon className="size-4" /></a>
          </div>
        </div>
        <nav aria-label="Quick links">
          <h2 className="mb-3 font-display text-lg font-semibold text-cream-50">Quick links</h2>
          <ul className="space-y-2 text-sm">{QUICK_LINKS.map((l) => <li key={l.href}><Link className="text-cream-200 hover:text-white hover:underline" href={l.href}>{l.label}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Crop categories">
          <h2 className="mb-3 font-display text-lg font-semibold text-cream-50">Crop categories</h2>
          <ul className="space-y-2 text-sm">{CROP_CATEGORIES.map((c) => <li key={c}><Link className="text-cream-200 hover:text-white hover:underline" href={`/batches?category=${encodeURIComponent(c)}`}>{c}</Link></li>)}</ul>
        </nav>
        <div>
          <h2 className="mb-3 font-display text-lg font-semibold text-cream-50">Contact</h2>
          <ul className="space-y-2 text-sm text-cream-200">
            <li className="flex items-center gap-2"><Mail aria-hidden className="size-4" /><a className="hover:underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
            <li className="flex items-center gap-2"><Phone aria-hidden className="size-4" />{CONTACT.phone}</li>
            <li className="flex items-center gap-2"><MapPin aria-hidden className="size-4" />{CONTACT.address}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-forest-800 py-4 text-center text-sm text-cream-200">&copy; {year} KrishiHaat. All rights reserved.</div>
    </footer>
  );
}
