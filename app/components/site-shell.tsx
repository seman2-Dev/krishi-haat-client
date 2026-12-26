import Link from "next/link";

export function SiteHeader() {
  return <>
    <div className="announcement"><span>THE HARVEST IS BETTER WHEN IT’S SHARED</span><span>Grown here, for here · Bangladesh</span></div>
    <header className="site-header">
      <div className="header-main wrap">
        <Link className="brand" href="/" aria-label="KrishiHaat home"><span className="brand-mark"><svg viewBox="0 0 40 40" aria-hidden="true"><path className="brand-basket-handle" d="M10 21c1-8 4.5-12 10-12s9 4 10 12"/><circle className="brand-fruit-berry" cx="13" cy="16" r="4.2"/><circle className="brand-fruit-orange" cx="22" cy="14.5" r="5.3"/><path className="brand-leaf" d="M23 9c3.3-5 7.2-4.8 9.2-3.8-.5 4.1-3.1 6.3-8.1 6.1Z"/><path className="brand-carrot" d="M28 14c3.1.2 4.3 2.2 3.4 4.7l-4.1 5-1.5-6.2c-.5-2 0-3.3 2.2-3.5Z"/><path className="brand-basket" d="M6.5 20.5h27l-3.2 12H9.7l-3.2-12Z"/><path className="brand-basket-lines" d="M12 22.5 14 30m6-7.5V30m6-7.5L24 30M8.5 26.5h23"/></svg></span><span className="brand-type">Krishi<span>Haat</span><small>FROM OUR FIELDS, WITH CARE</small></span></Link>
        <form action="/batches" className="header-search"><label className="sr-only" htmlFor="site-search">Search this season’s harvest</label><input id="site-search" name="search" placeholder="Find mangoes, growers, good things…"/><button aria-label="Search">⌕</button></form>
        <div className="header-actions"><Link className="nav-cart" href="/batches" aria-label="Browse harvest" title="Browse harvest"><CartIcon/></Link><Link className="text-link" href="/login">Log in</Link><Link className="button button-dark button-small" href="/register">Join the harvest <span>↗</span></Link></div>
        <details className="mobile-nav"><summary aria-label="Open navigation"><span></span><span></span><span></span></summary><nav><Link href="/">Home</Link><Link className="mobile-shop-link" href="/batches"><BasketIcon/>Harvest market</Link><Link href="/about">Our story</Link><Link href="/assistant">Ask the harvest desk</Link><Link href="/login">Log in</Link></nav></details>
      </div>
      <nav className="main-nav wrap" aria-label="Main navigation"><div className="nav-links"><Link className="nav-shop-link" href="/batches"><BasketIcon/>The harvest market <span>↗</span></Link><Link href="/about">Our story</Link><Link href="/assistant">Harvest desk <span className="nav-new">ASK US</span></Link></div><Link className="nav-season" href="/batches">Now gathering · Summer ’26 <span>↗</span></Link></nav>
    </header>
  </>;
}

function BasketIcon() {
  return <svg className="basket-icon" viewBox="0 0 24 24" aria-hidden="true"><path className="basket-fruit" d="M15.7 8.8c-2.2-.3-3-2.1-2.4-4.3 2.6.3 3.7 1.7 3.3 3.7 1.1-1.7 2.6-2 3.8-1.7-.5 2.4-2 3.3-4.7 2.3Z"/><path d="M4 11h16l-1.5 9.5h-13L4 11Z"/><path d="m7.5 11 4.5-7 4.5 7M8.3 13.5l.7 4.5m3-4.5v4.5m3-4.5-.7 4.5"/></svg>;
}

function CartIcon() {
  return <svg className="cart-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.8 4h2.1l2.2 11.2a2.1 2.1 0 0 0 2.1 1.7h7.6a2.1 2.1 0 0 0 2-1.5L21 8H6"/><path d="M7 8h13l-2.1 7H8.4L7 8Z"/><circle cx="9.5" cy="20" r="1.25"/><circle cx="17" cy="20" r="1.25"/></svg>;
}

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="footer-intro wrap"><Link className="footer-brand" href="/" aria-label="KrishiHaat home"><span className="footer-brand-icon">kh</span><span>Krishi<em>Haat</em><small>FROM OUR FIELDS, WITH CARE</small></span></Link><p>We’re bringing growers and neighbours closer through seasonal harvests, clear growing stories, and food with a real place behind it.</p><Link className="footer-market-link" href="/batches">Meet this season’s growers <span>↗</span></Link></div>
    <div className="footer-details wrap">
      <section className="footer-detail-column"><h2>CONTACT &amp; SUPPORT</h2><p>Questions about the harvest or your account? The Harvest Desk is here to help.</p><Link className="footer-contact-link" href="/assistant">Visit the Harvest Desk <span>↗</span></Link><a className="footer-contact-link" href="mailto:hello@krishihaat.com">hello@krishihaat.com <span>↗</span></a></section>
      <nav className="footer-detail-column" aria-label="Crop categories"><h2>GROWING CATEGORIES</h2>{["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"].map((category) => <Link href={`/batches?category=${encodeURIComponent(category)}`} key={category}>{category}</Link>)}</nav>
      <nav className="footer-detail-column" aria-label="Explore KrishiHaat"><h2>USEFUL LINKS</h2><Link href="/batches">Seasonal harvest market</Link><Link href="/about">About KrishiHaat</Link><Link href="/assistant">Ask the Harvest Desk</Link><Link href="/register">Join the harvest</Link></nav>
      <section className="footer-detail-column"><h2>YOUR ACCOUNT</h2><Link href="/login">Log in</Link><Link href="/register">Create an account</Link><Link href="/dashboard">Your field journal</Link><div className="footer-app-note"><span className="footer-app-icon">✦</span><span><b>Mobile app</b><small>Coming soon. The market is here on web.</small></span></div></section>
      <section className="footer-detail-column footer-location"><h2>GROWN HERE</h2><p>Dhaka, Bangladesh</p><span>Rooted in local seasons.<br/>Made for growers and neighbours.</span><span>Phone support details coming soon.</span><Link className="footer-location-link" href="/about">Our way of growing <span>↗</span></Link><div className="footer-social" aria-label="Social links"><span aria-disabled="true" title="Official X profile coming soon">𝕏</span><small>Social channels coming soon</small></div></section>
    </div>
    <div className="footer-bottom"><div className="wrap"><span>© 2026 KrishiHaat</span><span>Good food, grown with care.</span><Link href="/batches">Back to the market ↑</Link></div></div>
  </footer>;
}

export function SectionLabel({ children, number }: { children: React.ReactNode; number?: string }) {
  return <div className="section-label"><span>{number ?? "FIELD NOTE"}</span><span>{children}</span><i></i></div>;
}
