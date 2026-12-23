"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const slides = [
  { image: "/images/vegetables.png", alt: "A colourful spread of fresh vegetables at market", caption: "THE GARDEN / READY TO GATHER", stamp: "garden\ndays", tag: "01 / GARDEN" },
  { image: "/images/mangoes.webp", alt: "A pile of ripe mangoes, ready for the season", caption: "THE ORCHARD / RAJSHAHI", stamp: "mango\nseason", tag: "02 / ORCHARD" },
  { image: "/images/kie-ker-tomato-1561565_1920.jpg", alt: "Ripe tomatoes growing on the vine", caption: "THE FIELD / PICKED WITH CARE", stamp: "tomato\ntime", tag: "03 / FIELD" },
  { image: "/images/desertrose7-beetroot-687251_1920.jpg", alt: "Fresh beetroot just gathered from the soil", caption: "THE PATCH / GROWN CLOSE BY", stamp: "rooted\nhere", tag: "04 / PATCH" },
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

  return <section className="home-feature" aria-labelledby="hero-title" aria-roledescription="carousel">
    <div className="hero-wordmark-marquee" aria-hidden="true"><div className="hero-wordmark-track"><span>KRISHIHAAT <i>✳</i> GROWN HERE, FOR HERE <i>✳</i> GOOD FOOD, CLOSER <i>✳</i></span><span>KRISHIHAAT <i>✳</i> GROWN HERE, FOR HERE <i>✳</i> GOOD FOOD, CLOSER <i>✳</i></span></div></div>
    <div className="home-feature-content"><p className="home-feature-kicker"><span className="live-dot"/> THE NEXT HARVEST IS TAKING SHAPE</p><h1 id="hero-title">Good food has<br/><em>a way home.</em></h1><p>Know who grew it. Know when it’s picked. Bring more meaning to what’s on the table.</p><div className="hero-buttons"><Link className="button button-orange" href="/batches">Find your next harvest <span>↗</span></Link><Link className="button button-white" href="/about">Why we grow this way <span>↗</span></Link></div></div>
    <div className="hero-showcase">
      <div className="hero-gallery-card hero-gallery-left"><Image src="/images/vegetable-harvest.webp" alt="A colourful harvest of garden vegetables" fill sizes="(max-width: 700px) 35vw, 24vw"/><span>GROWN WITH CARE</span><b>From the garden</b></div>
      <div className="hero-carousel-panel"><div className="hero-slides" aria-live="off">{slides.map((slide, index) => <div className={`hero-slide${active === index ? " is-active" : ""}`} key={slide.image} aria-hidden={active !== index}><Image src={slide.image} alt={active === index ? slide.alt : ""} fill priority={index === 0} sizes="(max-width: 700px) 100vw, 56vw"/></div>)}</div><div className="hero-image-wash"/><div className="feature-season-stamp" aria-hidden="true"><span>THIS IS</span><b>{slides[active].stamp.split("\n").map((line, index) => <span key={line}>{index > 0 && <br/>}{line}</span>)}</b><span>{slides[active].tag}</span></div><div className="hero-panel-label"><span>SEASONAL HARVEST / {String(active + 1).padStart(2, "0")}</span><b>{slides[active].caption}</b></div><div className="hero-controls" aria-label="Hero photo controls"><button type="button" onClick={() => move(-1)} aria-label="Previous hero photo">←</button><div className="hero-dots" role="group" aria-label="Choose a hero photo">{slides.map((slide,index)=><button type="button" key={slide.tag} className={index===active?"active":""} aria-label={`Show photo ${index+1}: ${slide.tag}`} aria-pressed={index===active} onClick={()=>setActive(index)}/>)}</div><button type="button" onClick={() => move(1)} aria-label="Next hero photo">→</button><button type="button" className="hero-pause" onClick={() => setPaused(value=>!value)} aria-label={paused?"Play hero photos":"Pause hero photos"}>{paused?"▶":"Ⅱ"}</button></div></div>
      <div className="hero-gallery-card hero-gallery-right"><Image src="/images/mangoes.webp" alt="Fresh mangoes gathered for the season" fill sizes="(max-width: 700px) 35vw, 24vw"/><span>ORCHARD PICK</span><b>Ready to gather</b></div>
      <div className="hero-showcase-note"><span>✳</span> A good season starts close to home.</div>
    </div>
  </section>;
}
