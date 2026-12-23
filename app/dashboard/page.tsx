import Link from "next/link";
import { SectionLabel } from "../components/site-shell";
import { getBatches, produceIcon, displayDate } from "../lib/market";
import { Suspense } from "react";

export const metadata = { title: "Your field journal" };

export default function DashboardPage() {
  return <Suspense fallback={<main id="main" className="dashboard-page wrap"><div className="dashboard-heading"><div><SectionLabel number="YOUR FIELD JOURNAL">A place to keep track</SectionLabel><h1>Good morning,<br/><em>neighbour.</em></h1><p>Gathering the latest harvests…</p></div><span className="dashboard-avatar">KH</span></div></main>}><DashboardContent /></Suspense>;
}

async function DashboardContent() {
  const result = await getBatches("limit=3&sort=latest&inStock=true");
  const batches = result?.batches ?? [];
  return <main id="main" className="dashboard-page wrap"><div className="dashboard-heading"><div><SectionLabel number="YOUR FIELD JOURNAL">A place to keep track</SectionLabel><h1>Good morning,<br/><em>neighbour.</em></h1><p>Here are a few harvests currently listed by growers.</p></div><span className="dashboard-avatar">KH</span></div><div className="dashboard-columns"><section className="dashboard-panel"><div className="panel-heading"><h2>Growing now</h2><Link href="/batches">THE MARKET ↗</Link></div><div className="dashboard-list">{batches.map((batch) => <Link href={`/batches/${batch.id}`} key={batch.id}><span className="list-icon">{produceIcon(batch.cropName)}</span><span><b>{batch.title}</b><small>{batch.district} · {displayDate(batch.harvestDay)}</small></span><strong>৳{batch.pricePerKg} / kg</strong></Link>)}{!batches.length && <p className="dashboard-empty">{result ? "No open harvests are listed right now." : "The harvest market is temporarily unavailable."}</p>}</div></section><section className="dashboard-panel dashboard-note"><p className="eyebrow">ACCOUNT SERVICES</p><h2>Keep your season<br/><em>close at hand.</em></h2><p>Sign in to see your account, orders, and grower tools. Ordering remains unavailable in this release.</p><Link className="button button-dark" href="/login">Log in to your account ↗</Link></section></div><div className="dashboard-foot"><span>MARKET DATA / LIVE</span><Link href="/register">CREATE AN ACCOUNT ↗</Link></div></main>;
}
