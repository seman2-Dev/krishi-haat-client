"use client";

import { useEffect, useState } from "react";

type Season = "winter" | "rainy" | "summer";

const rainLines = Array.from({ length: 34 }, (_, index) => ({
  left: `${(index * 37 + 5) % 100}%`,
  delay: `${-((index * 17) % 29) / 10}s`,
  duration: `${1.1 + ((index * 7) % 9) / 10}s`,
}));

function getSeason(): Season {
  const month = Number(new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    month: "numeric",
  }).format(new Date()));

  if (month === 12 || month <= 2) return "winter";
  if (month >= 6 && month <= 9) return "rainy";
  return "summer";
}

export function SeasonalAtmosphere() {
  const [season, setSeason] = useState<Season | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setSeason(getSeason()));
    return () => cancelAnimationFrame(frame);
  }, []);

  if (!season) return null;

  return (
    <div className={`seasonal-atmosphere season-${season}`} aria-hidden="true">
      {season === "winter" && <><span className="season-fog fog-low"/><span className="season-fog fog-mid"/><span className="season-fog fog-high"/></>}
      {season === "rainy" && rainLines.map((line, index) => (
        <span
          className="season-rain-line"
          key={index}
          style={{ left: line.left, animationDelay: line.delay, animationDuration: line.duration }}
        />
      ))}
      {season === "summer" && <><span className="summer-glow"/><span className="summer-sheen"/></>}
    </div>
  );
}
