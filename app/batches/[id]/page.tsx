import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionLabel } from "../../components/site-shell";
import { displayDate, getBatch } from "../../lib/market";
import { Suspense } from "react";

export default function BatchDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main id="main" className="detail-page wrap"><div className="detail-layout"><div className="detail-image market-loading"/><div className="market-loading detail-skeleton"/></div></main>}><BatchDetails params={params} /></Suspense>;
}

async function BatchDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const batch = await getBatch(id);
  if (!batch) notFound();
  const harvest = displayDate(batch.harvestDay);
  return <main id="main" className="detail-page wrap"><Link className="back-link" href="/batches">← BACK TO THE MARKET</Link><div className="detail-layout"><div className="detail-image"><Image src={batch.image} alt={batch.title} fill unoptimized sizes="(max-width: 800px) 100vw, 56vw"/><span className="harvest-tag">A SEASONAL HARVEST</span><div className="detail-photo-credit">FROM {batch.district.toUpperCase()} · BANGLADESH</div></div><div className="detail-copy"><SectionLabel number="GROWER NOTE / 01">A little about this one</SectionLabel><h1>{batch.title}</h1><p className="detail-place">⌖ {batch.district}</p><p className="detail-description">{batch.description}</p><div className="detail-facts"><div><span>EXPECTED HARVEST</span><b>{harvest}</b></div><div><span>GROWN BY</span><b>{batch.farmName || batch.operatorName}</b></div><div><span>MINIMUM SHARE</span><b>{batch.minOrderKg} kg</b></div></div><div className="detail-order"><p>YOUR SHARE</p><strong>৳{batch.pricePerKg}<small> / kg</small></strong><p>Ordering and payment are not available in the current release. Your harvest details come directly from the market listing.</p><button className="button button-disabled" disabled>Pre-order unavailable</button><Link className="under-link" href="/login">Already have an account? Log in <span>↗</span></Link></div></div></div><section className="detail-bottom"><span>GOOD FOOD, GROWN WITH CARE.</span><Link href="/batches">FIND ANOTHER HARVEST ↗</Link></section></main>;
}
