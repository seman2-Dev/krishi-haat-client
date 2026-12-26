"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const slides = [
  { image: "/images/vegetables.jpg", alt: "A colourful spread of fresh vegetables at market", caption: "THE GARDEN / READY TO GATHER", stamp: "garden\ndays", tag: "01 / GARDEN", shortLabel: "From the garden" },
  { image: "/images/pineapple.jpg", alt: "Fresh pineapple gathered for the season", caption: "THE ORCHARD / GROWN WITH CARE", stamp: "fruit\nseason", tag: "02 / FRUIT", shortLabel: "Picked at its best" },
  { image: "/images/chinigura-rice.webp", alt: "A close view of fragrant Chinigura rice grains", caption: "THE GRAIN / GROWN CLOSE BY", stamp: "grain\nseason", tag: "03 / GRAIN", shortLabel: "Good grain, close by" },
  { image: "/images/hilsa-fish.png", alt: "Fresh Hilsa fish from a local river catch", caption: "THE RIVER / CAUGHT WITH CARE", stamp: "river\ncatch", tag: "04 / FISH", shortLabel: "Fresh from the river" },
  { image: "/images/honey.avif", alt: "Golden local honey gathered for the season", caption: "THE APIARY / A SWEETER SEASON", stamp: "golden\nharvest", tag: "05 / HONEY", shortLabel: "A sweeter season" },
  { image: "/images/milk-unsplash.jpg", alt: "Fresh farm milk prepared for the local market", caption: "THE DAIRY / MADE WITH CARE", stamp: "fresh\ndaily", tag: "06 / DAIRY", shortLabel: "Fresh from the farm" },
  { image: "/images/turmeric-unsplash.jpg", alt: "Fresh turmeric roots from the spice harvest", caption: "THE SPICE PATCH / ROOTED HERE", stamp: "rooted\nspice", tag: "07 / SPICE", shortLabel: "Rooted in the season" },
  { image: "/images/chiken-meat.jpg", alt: "Fresh chicken from the local meat market", caption: "THE FARM / RAISED WITH CARE", stamp: "farm\nfresh", tag: "08 / MEAT", shortLabel: "Raised with care" },
  { image: "/images/bif.jpg", alt: "Fresh beef from the local meat market", caption: "THE MARKET / SOURCED WITH CARE", stamp: "good\nfrom here", tag: "09 / MEAT", shortLabel: "Good food, nearby" },
];

const promoSlides = [slides[3], slides[7]];
const miniCardSlides = [
  [slides[0], slides[1], slides[2]],
  [slides[4], slides[5], slides[7]],
  [slides[6], slides[8], slides[0]],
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

  const promo = promoSlides[active % promoSlides.length];
  const miniCards = miniCardSlides.map((group, index) => group[(active + index) % group.length]);
  const categories = [["🥭", "Fruit"], ["🥬", "Vegetable"], ["🌾", "Rice & Grain"], ["🐟", "Fish"], ["🥩", "Meat"], ["🍯", "Honey & Dairy"], ["🌶️", "Spice"]];
  return <section className="home-feature" aria-labelledby="hero-title" aria-roledescription="carousel">
    <div className="market-hero-layout">
      <aside className="hero-category-rail"><h2><span>☷</span> SHOP BY CATEGORY</h2>{categories.map(([icon, name]) => <Link key={name} href={name === "Meat" ? "/batches?search=meat" : `/batches?category=${encodeURIComponent(name)}`}><span className="hero-category-icon">{icon}</span><span>{name}</span><b>›</b></Link>)}<Link className="hero-category-all" href="/batches"><span className="hero-category-icon">🧺</span><span>All harvests</span><b>↗</b></Link></aside>
      <div className="hero-banner-area">
        <div className="hero-banner-top">
          <div className="hero-carousel-panel"><div className="hero-slides" aria-live="off">{slides.map((slide, index) => <div className={`hero-slide${active === index ? " is-active" : ""}`} key={slide.image} aria-hidden={active !== index}><Image src={slide.image} alt={active === index ? slide.alt : ""} fill priority={index === 0} sizes="(max-width: 700px) 100vw, 55vw"/></div>)}</div><div className="hero-image-wash"/><div className="hero-banner-copy"><p className="home-feature-kicker"><span className="live-dot"/> THE NEXT HARVEST IS TAKING SHAPE</p><h1 id="hero-title">Good food has<br/><em>a way home.</em></h1><p>Know who grew it. Know when it’s picked. Bring more meaning to what’s on the table.</p><Link className="button button-orange" href="/batches">Find your next harvest <span>↗</span></Link></div><div className="feature-season-stamp" aria-hidden="true"><span>THIS IS</span><b>{slides[active].stamp.split("\n").map((line, index) => <span key={line}>{index > 0 && <br/>}{line}</span>)}</b><span>{slides[active].tag}</span></div><div className="hero-controls" aria-label="Hero photo controls"><button type="button" onClick={() => move(-1)} aria-label="Previous hero photo">←</button><div className="hero-dots" role="group" aria-label="Choose a hero photo">{slides.map((slide,index)=><button type="button" key={slide.tag} className={index===active?"active":""} aria-label={`Show photo ${index+1}: ${slide.tag}`} aria-pressed={index===active} onClick={()=>setActive(index)}/>)}</div><button type="button" onClick={() => move(1)} aria-label="Next hero photo">→</button><button type="button" className="hero-pause" onClick={() => setPaused(value=>!value)} aria-label={paused?"Play hero photos":"Pause hero photos"}>{paused?"▶":"Ⅱ"}</button></div></div>
          <Link className="hero-promo-tile" href="/batches">{promoSlides.map((product) => <Image className={`hero-card-image${promo === product ? " is-active" : ""}`} key={product.image} src={product.image} alt="" aria-hidden="true" fill sizes="(max-width: 700px) 100vw, 34vw"/>)}<span>{promo.caption}</span><b>{promo.shortLabel}</b><i>EXPLORE THE HARVEST ↗</i></Link>
        </div>
        <div className="hero-banner-bottom">{miniCards.map((product, index) => <Link className="hero-mini-banner" href="/batches" key={`mini-${index}`}>{miniCardSlides[index].map((image) => <Image className={`hero-card-image${product === image ? " is-active" : ""}`} key={image.image} src={image.image} alt="" aria-hidden="true" fill sizes="(max-width: 700px) 30vw, 22vw"/>)}<span>{product.tag}</span><b>{product.shortLabel}</b></Link>)}</div>
      </div>
    </div>
  </section>;
}
