import Link from "next/link";

export function SiteHeader() {
  return <>
    <div className="announcement"><span>THE HARVEST IS BETTER WHEN IT’S SHARED</span><span>Grown here, for here · Bangladesh</span></div>
    <header className="site-header">
      <div className="header-main wrap">
        <Link className="brand" href="/" aria-label="KrishiHaat home"><span className="brand-mark"><svg viewBox="0 0 40 40" aria-hidden="true"><path className="brand-leaf brand-leaf-one" d="M19.8 23.8C10.1 24.2 6.1 18.7 7 8.5c10.8 1.1 15.9 5.8 14.4 14.4Z"/><path className="brand-leaf brand-leaf-two" d="M20.2 23.8C19.4 14 24.1 8.5 33 7.5c.7 10.5-3.4 16.2-12.8 16.3Z"/><path className="brand-stem" d="M19.8 32V18.5M8 29h24M11 33h18"/><circle className="brand-seed" cx="20" cy="34" r="1.5"/></svg></span><span className="brand-type">Krishi<span>Haat</span><small>FROM OUR FIELDS, WITH CARE</small></span></Link>
        <form action="/batches" className="header-search"><label className="sr-only" htmlFor="site-search">Search this season’s harvest</label><input id="site-search" name="search" placeholder="Find mangoes, growers, good things…"/><button aria-label="Search">⌕</button></form>
        <div className="header-actions"><Link className="text-link" href="/login">Log in</Link><Link className="button button-dark button-small" href="/register">Join the harvest <span>↗</span></Link></div>
        <details className="mobile-nav"><summary aria-label="Open navigation"><span></span><span></span><span></span></summary><nav><Link href="/">Home</Link><Link className="mobile-shop-link" href="/batches"><BasketIcon/>Harvest market</Link><Link href="/about">Our story</Link><Link href="/assistant">Ask the harvest desk</Link><Link href="/login">Log in</Link></nav></details>
      </div>
      <nav className="main-nav wrap" aria-label="Main navigation"><div className="nav-links"><Link className="nav-shop-link" href="/batches"><BasketIcon/>The harvest market <span>↗</span></Link><Link href="/about">Our story</Link><Link href="/assistant">Harvest desk <span className="nav-new">ASK US</span></Link></div><Link className="nav-season" href="/batches">Now gathering · Summer ’26 <span>↗</span></Link></nav>
    </header>
  </>;
}

function BasketIcon() {
  return <svg className="basket-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h16l-1.5 10h-13L4 10Z"/><path d="m8 10 4-6 4 6M8 13v4m4-4v4m4-4v4"/></svg>;
}

export function SiteFooter() {
  return <footer className="site-footer"><div className="footer-top wrap"><div className="footer-cta"><p className="eyebrow">A closer kind of food system</p><h2>Good food has<br/><em>a way home.</em></h2><Link className="button button-light" href="/batches">Meet this season’s growers <span>↗</span></Link></div><div className="footer-links"><div><b>Explore</b><Link href="/batches">Harvest market</Link><Link href="/about">Our story</Link><Link href="/assistant">Harvest desk</Link></div><div><b>Your account</b><Link href="/login">Log in</Link><Link href="/register">Create an account</Link><Link href="/dashboard">Dashboard preview</Link></div><div><b>Say hello</b><a href="mailto:hello@krishihaat.com">hello@krishihaat.com</a><span>Dhaka, Bangladesh</span><span>Grown with care, always.</span></div></div></div><div className="footer-bottom wrap"><span>© 2026 KrishiHaat · A little closer to the source.</span><span>Field notes / No. 01</span><a href="https://x.com" aria-label="KrishiHaat on X">𝕏</a></div></footer>;
}

export function SectionLabel({ children, number }: { children: React.ReactNode; number?: string }) {
  return <div className="section-label"><span>{number ?? "FIELD NOTE"}</span><span>{children}</span><i></i></div>;
}
