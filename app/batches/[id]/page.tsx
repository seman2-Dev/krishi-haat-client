import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionLabel } from "../../components/site-shell";
import { displayDate, getBatch } from "../../lib/market";
import { Suspense } from "react";
import { PreOrderPanel } from "../../components/preorder-panel";

export default function BatchDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main id="main" className="detail-page wrap"><div className="detail-layout"><div className="detail-image market-loading"/><div className="market-loading detail-skeleton"/></div></main>}><BatchDetails params={params} /></Suspense>;
}

async function BatchDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const batch = await getBatch(id);
  if (!batch) notFound();
  const harvest = displayDate(batch.harvestDay);
  const sold = batch.totalKg ? batch.totalKg - batch.availableKg : batch.soldKg ?? 0;
  const progress = batch.totalKg ? Math.max(0, Math.min(100, sold / batch.totalKg * 100)) : 0;
  return <main id="main" className="detail-page wrap"><Link className="back-link" href="/batches">← BACK TO THE MARKET</Link><div className="detail-layout"><div className="detail-image"><Image src={batch.image} alt={batch.title} fill unoptimized sizes="(max-width: 800px) 100vw, 56vw"/><span className="harvest-tag">{batch.isSoldOut || batch.availableKg === 0 ? "SOLD OUT / " : ""}{batch.category.toUpperCase()} / {batch.district.toUpperCase()}</span><div className="detail-photo-credit">FROM {batch.district.toUpperCase()} · BANGLADESH</div></div><div className="detail-copy"><SectionLabel number="GROWER NOTE / 01">A little about this one</SectionLabel><h1>{batch.title}</h1><p className="detail-place">⌖ {batch.district} · {batch.cropName} / {batch.category}</p><p className="detail-description">{batch.description}</p><div className="detail-facts"><div><span>EXPECTED HARVEST</span><b>{harvest}</b></div><div><span>GROWER GROUP</span><b>{batch.farmName || "—"}</b></div><div><span>OPERATOR</span><b>{batch.operatorName}</b></div><div><span>MINIMUM SHARE</span><b>{batch.minOrderKg} kg</b></div><div><span>AVAILABLE</span><b>{batch.availableKg} kg{batch.totalKg ? ` of ${batch.totalKg} kg` : ""}</b></div></div>{batch.totalKg !== undefined && <div className="batch-progress" aria-label={`${Math.round(progress)} percent of the harvest sold`}><span><i style={{ width: `${progress}%` }}/></span><small>{batch.soldKg ?? sold} kg gathered · {batch.availableKg} kg remaining</small></div>}<PreOrderPanel batch={batch}/></div></div><section className="detail-bottom"><span>GOOD FOOD, GROWN WITH CARE.</span><Link href="/batches">FIND ANOTHER HARVEST ↗</Link></section></main>;
}
