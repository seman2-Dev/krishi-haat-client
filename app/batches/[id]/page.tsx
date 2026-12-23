import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SectionLabel } from "../../components/site-shell";

const batches = [
  { title: "Rajshahi Himsagar Mango", district: "Bagha, Rajshahi", harvest: "18 June 2026", price: "120", min: "5 kg", image: "/images/mangoes.webp", grower: "Rahman Family Orchard", desc: "A fragrant, golden Himsagar grown slowly in the red earth around Bagha. This is a small family orchard where the fruit is allowed to ripen naturally on the tree before it is picked for your order." },
  { title: "Natore Garden Basket", district: "Baraigram, Natore", harvest: "12 June 2026", price: "68", min: "3 kg", image: "/images/vegetables.png", grower: "Matin’s Green Patch", desc: "A generous mix of whatever is thriving in the garden this week. Expect leafy greens, tender tomatoes, herbs, and the small surprises that come with growing in season." },
  { title: "Barind Orchard Mango", district: "Puthia, Rajshahi", harvest: "22 June 2026", price: "110", min: "5 kg", image: "/images/grower.jpg", grower: "Barind Growers Circle", desc: "Tree-ripened fruit from a cooperative orchard with a shared commitment to thoughtful, low-waste harvests." },
];

export default function BatchDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main id="main" className="detail-page wrap"><div className="detail-layout"><div className="detail-image market-loading"/><div className="market-loading detail-skeleton"/></div></main>}><BatchDetails params={params}/></Suspense>;
}

async function BatchDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const batch = batches[Number(id)-1]; if (!batch) notFound();
  return <main id="main" className="detail-page wrap"><Link className="back-link" href="/batches">← BACK TO THE MARKET</Link><div className="detail-layout"><div className="detail-image"><Image src={batch.image} alt={batch.title} fill sizes="(max-width: 800px) 100vw, 56vw"/><span className="harvest-tag">A SEASONAL HARVEST</span><div className="detail-photo-credit">FROM {batch.district.toUpperCase()} · BANGLADESH</div></div><div className="detail-copy"><SectionLabel number="GROWER NOTE / 01">A little about this one</SectionLabel><h1>{batch.title}</h1><p className="detail-place">⌖ {batch.district}</p><p className="detail-description">{batch.desc}</p><div className="detail-facts"><div><span>EXPECTED HARVEST</span><b>{batch.harvest}</b></div><div><span>GROWN BY</span><b>{batch.grower}</b></div><div><span>MINIMUM SHARE</span><b>{batch.min}</b></div></div><div className="detail-order"><p>YOUR SHARE</p><strong>৳{batch.price}<small> / kg</small></strong><p>Ordering and payment are not available in this preview. The pre-order flow remains disabled until it is connected to the server.</p><button className="button button-disabled" disabled>Pre-order unavailable in preview</button><Link className="under-link" href="/login">Already have an account? Log in <span>↗</span></Link></div></div></div><section className="detail-bottom"><span>GOOD FOOD, GROWN WITH CARE.</span><Link href="/batches">FIND ANOTHER HARVEST ↗</Link></section></main>;
}
