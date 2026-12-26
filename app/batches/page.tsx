import Image from "next/image";
import Link from "next/link";
import { SectionLabel } from "../components/site-shell";
import { getBatches, produceIcon, displayDate } from "../lib/market";
import { Suspense } from "react";
import { DISTRICTS } from "../lib/districts";

const categories = ["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"];
const sortOptions = ["latest", "price-asc", "price-desc", "harvest-asc"];

function pageHref(params: URLSearchParams, page: number) {
  const next = new URLSearchParams(params);
  next.set("page", String(page));
  return `/batches?${next.toString()}`;
}

function visiblePages(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 5) return Array.from({ length: total }, (_, index) => index + 1);
  const pages: (number | "ellipsis")[] = [1];
  if (current > 3) pages.push("ellipsis");
  for (let page = Math.max(2, current - 1); page <= Math.min(total - 1, current + 1); page += 1) pages.push(page);
  if (current < total - 2) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

export default function BatchesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <Suspense fallback={<main id="main" className="market-page wrap"><div className="market-intro"><h1>Harvest,<br/><em>on its way.</em></h1></div><div className="market-grid"><div className="market-card market-loading"/><div className="market-card market-loading"/><div className="market-card market-loading"/></div></main>}><BatchListing searchParams={searchParams} /></Suspense>;
}

async function BatchListing({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const clean = new URLSearchParams();
  const search = typeof params.search === "string" ? params.search.slice(0, 100) : "";
  const requestedCategory = typeof params.category === "string" ? params.category : "";
  const category = categories.includes(requestedCategory) ? requestedCategory : "";
  const requestedDistrict = typeof params.district === "string" ? params.district : "";
  const district = (DISTRICTS as readonly string[]).includes(requestedDistrict) ? requestedDistrict : "";
  const requestedSort = typeof params.sort === "string" ? params.sort : "latest";
  const sort = sortOptions.includes(requestedSort) ? requestedSort : "latest";
  const requestedPage = typeof params.page === "string" ? Number(params.page) : 1;
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  if (search) clean.set("search", search);
  if (category) clean.set("category", category);
  if (district) clean.set("district", district);
  clean.set("sort", sort);
  clean.set("page", String(page));
  clean.set("limit", "9");
  const data = await getBatches(clean.toString());
  const batches = data?.batches ?? [];
  const totalPages = data?.totalPages ?? 0;
  const currentPage = data?.page ?? page;
  const filterParams = new URLSearchParams(clean);
  filterParams.delete("page");
  filterParams.delete("limit");

  return <main id="main" className="market-page"><section className="market-intro wrap"><div><SectionLabel number="THE MARKET / OPEN HARVESTS">Gathered for this season</SectionLabel><h1>Harvest,<br/><em>on its way.</em></h1><p>Fresh from a real place, grown by people who care. Find what’s coming into season and reserve your share.</p></div><div className="market-note"><span className="note-circle">🥬</span><span>Every batch has<br/>a grower, a place,<br/>and a day.</span></div></section>
    <div className="catalog-layout wrap"><aside className="catalog-sidebar"><div className="catalog-shop-title">Shop by season</div><form action="/batches" className="catalog-filters"><label><span>FIND A HARVEST</span><input name="search" maxLength={100} defaultValue={search} placeholder="Mango, garden…"/></label><label><span>GROWING GROUP</span><select name="category" defaultValue={category}><option value="">Everything</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label><span>GROWN IN</span><select name="district" defaultValue={district}><option value="">Any district</option>{DISTRICTS.map((item) => <option key={item}>{item}</option>)}</select></label><label><span>ARRANGE BY</span><select name="sort" defaultValue={sort}><option value="latest">Just listed</option><option value="price-asc">Price: low first</option><option value="price-desc">Price: high first</option><option value="harvest-asc">Harvest date</option></select></label><button className="button button-orange" type="submit">Show harvests <span>↗</span></button></form><div className="catalog-side-note"><span>🥬</span><p>Good things come in their own season. This is what’s growing now.</p></div></aside><section className="catalog-content"><div className="market-result"><span>{data ? `SHOWING ${batches.length} OF ${data.total} HARVESTS` : "HARVESTS TEMPORARILY UNAVAILABLE"}</span><span>ALL PRICES IN BDT / KG</span></div><div className="market-grid">{batches.length ? batches.map((batch) => <article className="market-card" key={batch.id}><Link className="market-image" href={`/batches/${batch.id}`}><Image src={batch.image} alt={batch.title} fill unoptimized sizes="(max-width: 700px) 92vw, (max-width: 1100px) 30vw, 18vw"/><span className="harvest-tag">{batch.isSoldOut || batch.availableKg === 0 ? "SOLD OUT / " : ""}{batch.category} / {batch.district}</span><span className="image-arrow">↗</span></Link><div className="market-card-content"><p className="eyebrow">PICKING FROM {batch.district.toUpperCase()} · {displayDate(batch.harvestDay).toUpperCase()}</p><h2><span className="market-product-icon" aria-hidden="true">{produceIcon(batch.cropName)}</span>{batch.title}</h2><p>{batch.description}</p><div className="market-card-meta"><span className="market-price"><b>৳{batch.pricePerKg}</b> / kg</span><span>{batch.availableKg} kg available</span><Link href={`/batches/${batch.id}`}>MEET THIS HARVEST ↗</Link></div></div></article>) : <div className="empty-harvest"><span>🥬</span><h2>{data ? "Nothing in this patch just yet." : "The harvest market is taking a moment."}</h2><p>{data ? "Try a different search or browse all of the open harvests." : "Please try again shortly."}</p>{data && <Link className="button button-dark" href="/batches">Clear the filters ↗</Link>}</div>}</div>
    {data && totalPages > 1 && <nav className="market-pagination" aria-label="Harvest pages">
      {currentPage > 1 ? <Link rel="prev" href={pageHref(filterParams, currentPage - 1)}>Previous</Link> : <span aria-disabled="true">Previous</span>}
      <div className="pagination-pages">{visiblePages(currentPage, totalPages).map((item, index) => item === "ellipsis"
        ? <span key={`ellipsis-${index}`} aria-hidden="true">…</span>
        : <Link key={item} href={pageHref(filterParams, item)} aria-current={item === currentPage ? "page" : undefined} aria-label={`Page ${item}`}>{item}</Link>)}</div>
      {currentPage < totalPages ? <Link rel="next" href={pageHref(filterParams, currentPage + 1)}>Next</Link> : <span aria-disabled="true">Next</span>}
    </nav>}
    </section></div>
    <div className="market-foot wrap"><span>GOOD THINGS TAKE THEIR SEASON.</span><span>CHECK BACK SOON / GOOD THINGS TAKE TIME</span></div></main>;
}
