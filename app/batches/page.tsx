import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { SectionLabel } from "../components/site-shell";

const items = [
  ["Rajshahi Himsagar Mango", "Fruit", "Rajshahi", "18 June", "120", "/images/mangoes.webp", "The bright, honey-sweet first pick from a family orchard.", 15, true],
  ["Natore Garden Basket", "Vegetable", "Natore", "12 June", "68", "/images/vegetables.png", "A just-picked mix of what is thriving in the garden.", 10, false],
  ["Bagha Tree-Ripened Mango", "Fruit", "Rajshahi", "22 June", "110", "/images/grower.jpg", "Picked as the mangoes come into their own.", 12, false],
  ["Bogra Tomato Vines", "Vegetable", "Bogura", "15 June", "74", "/images/kie-ker-tomato-1561565_1920.jpg", "Vine-ripened tomatoes from a small field patch.", 8, false],
  ["Barind Summer Mangoes", "Fruit", "Rajshahi", "26 June", "125", "/images/mangoes.webp", "Deep colour, soft perfume, and a little patience.", 18, false],
  ["Green Patch Cabbage", "Vegetable", "Natore", "20 June", "82", "/images/ulleo-cabbage-3722517_1920.jpg", "Crisp, leafy cabbage gathered at the morning pick.", 10, false],
] as const;

export default function BatchesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <Suspense fallback={<main id="main" className="market-page wrap"><div className="market-intro"><h1>Harvest,<br/><em>on its way.</em></h1></div><div className="market-grid"><div className="market-card market-loading"/><div className="market-card market-loading"/><div className="market-card market-loading"/></div></main>}><BatchListing searchParams={searchParams}/></Suspense>;
}

async function BatchListing({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const search = typeof params.search === "string" ? params.search : "";
  const category = typeof params.category === "string" ? params.category : "";
  const district = typeof params.district === "string" ? params.district : "";
  const sort = typeof params.sort === "string" ? params.sort : "latest";
  let visible = items.filter(x => (!search || x[0].toLowerCase().includes(search.toLowerCase())) && (!category || x[1] === category) && (!district || x[2] === district));
  if (sort === "price-asc") visible = [...visible].sort((a,b) => Number(a[4])-Number(b[4]));
  if (sort === "price-desc") visible = [...visible].sort((a,b) => Number(b[4])-Number(a[4]));
  return <main id="main" className="market-page"><section className="market-intro wrap"><div><SectionLabel number="THE MARKET / OPEN HARVESTS">Gathered for this season</SectionLabel><h1>Harvest,<br/><em>on its way.</em></h1><p>Fresh from a real place, grown by people who care. Find what’s coming into season and reserve your share.</p></div><div className="market-note"><span className="note-circle">✳</span><span>Every batch has<br/>a grower, a place,<br/>and a day.</span></div></section>
  <div className="catalog-layout wrap"><aside className="catalog-sidebar"><div className="catalog-shop-title">Shop by season</div><form action="/batches" className="catalog-filters"><label><span>FIND A HARVEST</span><input name="search" defaultValue={search} placeholder="Mango, garden…"/></label><label><span>GROWING GROUP</span><select name="category" defaultValue={category}><option value="">Everything</option><option>Fruit</option><option>Vegetable</option></select></label><label><span>GROWN IN</span><select name="district" defaultValue={district}><option value="">Anywhere</option><option>Rajshahi</option><option>Natore</option><option>Bogura</option></select></label><label><span>ARRANGE BY</span><select name="sort" defaultValue={sort}><option value="latest">Just listed</option><option value="price-asc">Price: low first</option><option value="price-desc">Price: high first</option></select></label><button className="button button-orange" type="submit">Show harvests <span>↗</span></button></form><div className="catalog-side-note"><span>✳</span><p>Good things come in their own season. This is what’s growing now.</p></div></aside><section className="catalog-content"><div className="market-result"><span>{visible.length ? `SHOWING ${visible.length} OF ${items.length} HARVESTS` : "NO HARVESTS FOUND"}</span><span>ALL PRICES IN BDT / KG</span></div><div className="market-grid">{visible.length ? visible.map(x => {const batchId=items.indexOf(x)+1; const discount=Number(x[7]); const oldPrice=Math.round(Number(x[4])/(1-discount/100)); return <article className="market-card" key={x[0]}><Link className="market-image" href={`/batches/${batchId}`}><Image src={x[5]} alt={x[0]} fill sizes="(max-width: 700px) 92vw, (max-width: 1100px) 30vw, 18vw"/>{x[8] && <span className="new-item-ribbon">NEW ITEM!</span>}<span className="discount-ribbon">{discount}% OFF</span><span className="harvest-tag">{x[1]} / {x[2]}</span><span className="image-arrow">↗</span></Link><div className="market-card-content"><p className="eyebrow">PICKING FROM {x[2].toUpperCase()} · {x[3].toUpperCase()}</p><h2>{x[0]}</h2><p>{x[6]}</p><div className="market-card-meta"><span className="market-price"><b>৳{x[4]}</b> / kg <s>৳{oldPrice}</s></span><Link href={`/batches/${batchId}`}>MEET THIS HARVEST ↗</Link></div></div></article>}) : <div className="empty-harvest"><span>✳</span><h2>Nothing in this patch just yet.</h2><p>Try a different search or browse all of the open harvests.</p><Link className="button button-dark" href="/batches">Clear the filters ↗</Link></div>}</div></section></div>
  <div className="market-foot wrap"><span>MORE OF THE SEASON IS TAKING SHAPE.</span><span>CHECK BACK SOON / GOOD THINGS TAKE TIME</span></div></main>;
}
