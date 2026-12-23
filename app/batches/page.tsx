import Image from "next/image";
import Link from "next/link";
import { SectionLabel } from "../components/site-shell";
import { getBatches, produceIcon, displayDate } from "../lib/market";
import { Suspense } from "react";

export default function BatchesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <Suspense fallback={<main id="main" className="market-page wrap"><div className="market-intro"><h1>Harvest,<br/><em>on its way.</em></h1></div><div className="market-grid"><div className="market-card market-loading"/><div className="market-card market-loading"/><div className="market-card market-loading"/></div></main>}><BatchListing searchParams={searchParams} /></Suspense>;
}

async function BatchListing({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const clean = new URLSearchParams();
  for (const key of ["search", "category", "district", "sort"]) if (typeof params[key] === "string" && params[key]) clean.set(key, params[key] as string);
  clean.set("limit", "50");
  const search = typeof params.search === "string" ? params.search : "";
  const category = typeof params.category === "string" ? params.category : "";
  const district = typeof params.district === "string" ? params.district : "";
  const sort = typeof params.sort === "string" ? params.sort : "latest";
  const data = await getBatches(clean.toString());
  const batches = data?.batches ?? [];

  return <main id="main" className="market-page"><section className="market-intro wrap"><div><SectionLabel number="THE MARKET / OPEN HARVESTS">Gathered for this season</SectionLabel><h1>Harvest,<br/><em>on its way.</em></h1><p>Fresh from a real place, grown by people who care. Find what’s coming into season and reserve your share.</p></div><div className="market-note"><span className="note-circle">🥬</span><span>Every batch has<br/>a grower, a place,<br/>and a day.</span></div></section>
    <div className="catalog-layout wrap"><aside className="catalog-sidebar"><div className="catalog-shop-title">Shop by season</div><form action="/batches" className="catalog-filters"><label><span>FIND A HARVEST</span><input name="search" defaultValue={search} placeholder="Mango, garden…"/></label><label><span>GROWING GROUP</span><select name="category" defaultValue={category}><option value="">Everything</option><option>Fruit</option><option>Vegetable</option><option>Rice &amp; Grain</option><option>Fish</option><option>Honey &amp; Dairy</option><option>Spice</option></select></label><label><span>GROWN IN</span><input name="district" defaultValue={district} placeholder="Any district"/></label><label><span>ARRANGE BY</span><select name="sort" defaultValue={sort}><option value="latest">Just listed</option><option value="price-asc">Price: low first</option><option value="price-desc">Price: high first</option><option value="harvest-asc">Harvest date</option></select></label><button className="button button-orange" type="submit">Show harvests <span>↗</span></button></form><div className="catalog-side-note"><span>🥬</span><p>Good things come in their own season. This is what’s growing now.</p></div></aside><section className="catalog-content"><div className="market-result"><span>{data ? `SHOWING ${batches.length} OF ${data.total} HARVESTS` : "HARVESTS TEMPORARILY UNAVAILABLE"}</span><span>ALL PRICES IN BDT / KG</span></div><div className="market-grid">{batches.length ? batches.map((batch) => <article className="market-card" key={batch.id}><Link className="market-image" href={`/batches/${batch.id}`}><Image src={batch.image} alt={batch.title} fill unoptimized sizes="(max-width: 700px) 92vw, (max-width: 1100px) 30vw, 18vw"/><span className="harvest-tag">{batch.category} / {batch.district}</span><span className="image-arrow">↗</span></Link><div className="market-card-content"><p className="eyebrow">PICKING FROM {batch.district.toUpperCase()} · {displayDate(batch.harvestDay).toUpperCase()}</p><h2><span className="market-product-icon" aria-hidden="true">{produceIcon(batch.cropName)}</span>{batch.title}</h2><p>{batch.description}</p><div className="market-card-meta"><span className="market-price"><b>৳{batch.pricePerKg}</b> / kg</span><Link href={`/batches/${batch.id}`}>MEET THIS HARVEST ↗</Link></div></div></article>) : <div className="empty-harvest"><span>🥬</span><h2>{data ? "Nothing in this patch just yet." : "The harvest market is taking a moment."}</h2><p>{data ? "Try a different search or browse all of the open harvests." : "Please try again shortly."}</p>{data && <Link className="button button-dark" href="/batches">Clear the filters ↗</Link>}</div>}</div></section></div>
    <div className="market-foot wrap"><span>GOOD THINGS TAKE THEIR SEASON.</span><span>CHECK BACK SOON / GOOD THINGS TAKE TIME</span></div></main>;
}
