"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const slides = [
  { image: "/images/vegetables.png", alt: "A colourful spread of fresh vegetables at market", caption: "THE GARDEN / READY TO GATHER", stamp: "garden\ndays", tag: "01 / GARDEN" },
  { image: "/images/mangoes.webp", alt: "A pile of ripe mangoes, ready for the season", caption: "THE ORCHARD / RAJSHAHI", stamp: "mango\nseason", tag: "02 / ORCHARD" },
  { image: "/images/chinigura-rice.webp", alt: "A close view of fragrant Chinigura rice grains", caption: "THE GRAIN / GROWN CLOSE BY", stamp: "grain\nseason", tag: "03 / GRAIN" },
  { image: "/images/hilsa-fish.png", alt: "Fresh Hilsa fish from a local river catch", caption: "THE RIVER / CAUGHT WITH CARE", stamp: "river\ncatch", tag: "04 / FISH" },
  { image: "/images/honey-unsplash.jpg", alt: "Golden local honey gathered for the season", caption: "THE APIARY / A SWEETER SEASON", stamp: "golden\nharvest", tag: "05 / HONEY" },
  { image: "/images/turmeric-unsplash.jpg", alt: "Fresh turmeric roots from the spice harvest", caption: "THE SPICE PATCH / ROOTED HERE", stamp: "rooted\nspice", tag: "06 / SPICE" },
  { image: "/images/chiken-meat.jpg", alt: "Fresh chicken from the local meat market", caption: "THE FARM / RAISED WITH CARE", stamp: "farm\nfresh", tag: "07 / MEAT" },
];

export function AnimatedHero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(media.matches);
    updateMotion();
    media.addEventListener("change", updateMotion);
    return () => media.removeEventListener("change", updateMotion);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = window.setInterval(() => setActive(current => (current + 1) % slides.length), 5600);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion]);

  function move(direction: number) {
    setActive(current => (current + direction + slides.length) % slides.length);
  }

  const categories = [["🥭", "Fruit"], ["🥬", "Vegetable"], ["🌾", "Rice & Grain"], ["🐟", "Fish"], ["🍯", "Honey & Dairy"], ["🌶️", "Spice"]];
  return <section className="home-feature" aria-labelledby="hero-title" aria-roledescription="carousel">
    <div className="hero-wordmark-marquee" aria-hidden="true"><div className="hero-wordmark-track"><span>KRISHIHAAT <i>🥕</i> GROWN HERE, FOR HERE <i>🍅</i> GOOD FOOD, CLOSER <i>🥬</i></span><span>KRISHIHAAT <i>🥕</i> GROWN HERE, FOR HERE <i>🍅</i> GOOD FOOD, CLOSER <i>🥬</i></span></div></div>
    <div className="market-hero-layout">
      <aside className="hero-category-rail"><h2><span>☷</span> SHOP BY CATEGORY</h2>{categories.map(([icon, name]) => <Link key={name} href={`/batches?category=${encodeURIComponent(name)}`}><span className="hero-category-icon">{icon}</span><span>{name}</span><b>›</b></Link>)}<Link className="hero-category-all" href="/batches"><span className="hero-category-icon">🧺</span><span>All harvests</span><b>↗</b></Link></aside>
      <div className="hero-banner-area">
        <div className="hero-banner-top">
          <div className="hero-carousel-panel"><div className="hero-slides" aria-live="off">{slides.map((slide, index) => <div className={`hero-slide${active === index ? " is-active" : ""}`} key={slide.image} aria-hidden={active !== index}><Image src={slide.image} alt={active === index ? slide.alt : ""} fill priority={index === 0} sizes="(max-width: 700px) 100vw, 55vw"/></div>)}</div><div className="hero-image-wash"/><div className="hero-banner-copy"><p className="home-feature-kicker"><span className="live-dot"/> THE NEXT HARVEST IS TAKING SHAPE</p><h1 id="hero-title">Good food has<br/><em>a way home.</em></h1><p>Know who grew it. Know when it’s picked. Bring more meaning to what’s on the table.</p><Link className="button button-orange" href="/batches">Find your next harvest <span>↗</span></Link></div><div className="feature-season-stamp" aria-hidden="true"><span>THIS IS</span><b>{slides[active].stamp.split("\n").map((line, index) => <span key={line}>{index > 0 && <br/>}{line}</span>)}</b><span>{slides[active].tag}</span></div><div className="hero-controls" aria-label="Hero photo controls"><button type="button" onClick={() => move(-1)} aria-label="Previous hero photo">←</button><div className="hero-dots" role="group" aria-label="Choose a hero photo">{slides.map((slide,index)=><button type="button" key={slide.tag} className={index===active?"active":""} aria-label={`Show photo ${index+1}: ${slide.tag}`} aria-pressed={index===active} onClick={()=>setActive(index)}/>)}</div><button type="button" onClick={() => move(1)} aria-label="Next hero photo">→</button><button type="button" className="hero-pause" onClick={() => setPaused(value=>!value)} aria-label={paused?"Play hero photos":"Pause hero photos"}>{paused?"▶":"Ⅱ"}</button></div></div>
          <Link className="hero-promo-tile" href="/batches?category=Fruit"><Image src="/images/mangoes.webp" alt="Fresh mangoes gathered for the season" fill sizes="(max-width: 700px) 100vw, 34vw"/><span>ORCHARD / RAJSHAHI</span><b>Mango season<br/>is coming home.</b><i>EXPLORE FRUIT ↗</i></Link>
        </div>
        <div className="hero-banner-bottom"><Link className="hero-mini-banner" href="/batches?category=Vegetable"><Image src="/images/vegetable-harvest.webp" alt="A colourful harvest of garden vegetables" fill sizes="(max-width: 700px) 30vw, 22vw"/><span>GROWN WITH CARE</span><b>From the garden</b></Link><Link className="hero-mini-banner" href="/batches?category=Vegetable"><Image src="/images/kie-ker-tomato-1561565_1920.jpg" alt="Ripe tomatoes growing on the vine" fill sizes="(max-width: 700px) 30vw, 22vw"/><span>FIELD NOTES / 01</span><b>Picked at its best</b></Link><Link className="hero-mini-banner" href="/batches"><Image src="/images/desertrose7-beetroot-687251_1920.jpg" alt="Fresh beetroot just gathered from the soil" fill sizes="(max-width: 700px) 30vw, 22vw"/><span>GOOD FOOD, CLOSER</span><b>Meet your growers</b></Link></div>
      </div>
    </div>
  </section>;
}
