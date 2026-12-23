import type { CSSProperties } from "react";

const droplets = [
  [3, 2, 48, 8.2, 0.4, 8], [9, 20, 36, 6.7, 3.1, 7], [14, 5, 57, 9.1, 5.6, 9],
  [19, 37, 31, 7.4, 1.8, 6], [24, 12, 50, 8.8, 7.2, 8], [29, 54, 33, 6.3, 4.5, 7],
  [34, 3, 63, 9.4, 2.7, 8], [39, 29, 39, 7.1, 6.3, 6], [44, 8, 53, 8.5, 1.1, 9],
  [49, 47, 40, 6.9, 8.1, 7], [54, 1, 67, 9.7, 3.8, 8], [59, 26, 45, 7.8, 0.8, 6],
  [64, 10, 56, 8.6, 5.1, 9], [69, 42, 34, 6.5, 2.3, 7], [74, 4, 62, 9.3, 6.8, 8],
  [79, 31, 43, 7.5, 4.1, 6], [84, 7, 59, 8.9, 1.5, 9], [89, 49, 36, 6.6, 7.5, 7],
  [94, 14, 54, 8.4, 3.4, 8], [98, 39, 42, 7.2, 5.9, 6], [6, 64, 26, 6.1, 8.7, 7],
  [92, 68, 25, 6.4, 0.1, 8],
] as const;

export function WaterDroplets() {
  return (
    <div className="water-droplet-layer" aria-hidden="true">
      {droplets.map(([x, y, travel, duration, delay, size]) => {
        const style = {
          left: `${x}%`,
          top: `${y}vh`,
          animationDuration: `${duration}s`,
          animationDelay: `-${delay}s`,
          "--travel": `${travel}vh`,
          "--cycle": `${duration}s`,
          "--drop-size": `${size}px`,
        } as CSSProperties;
        return <span className="water-stream" key={`${x}-${y}`} style={style}><span className="water-trail"/><span className="water-halo"/><span className="water-drop"/></span>;
      })}
    </div>
  );
}
