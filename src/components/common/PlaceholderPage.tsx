import { Hammer } from 'lucide-react';
import { EmptyState } from './EmptyState';

/** Honest stand-in for pages that belong to a later roadmap phase. It never pretends to show real data. */
export function PlaceholderPage({ title, phase }: { title: string; phase: string }) {
  return (
    <div className="container-page py-10">
      <h1 className="mb-6 text-h1 font-bold">{title}</h1>
      <EmptyState icon={<Hammer aria-hidden className="size-6" />} title="Not built yet" description={`This page is part of a later roadmap phase (${phase}). The Phase 4 foundation provides its layout, navigation and route protection only.`} />
    </div>
  );
}
