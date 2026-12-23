const droplets = [
  [6, 62, 0.2], [15, 84, 1.7], [24, 48, 3.1], [34, 72, 4.4],
  [43, 91, 0.9], [52, 57, 2.5], [62, 78, 5.1], [71, 45, 3.8],
  [80, 88, 1.2], [90, 66, 4.8], [96, 40, 2.1], [3, 34, 5.5],
] as const;

export function WaterDroplets() {
  return (
    <div className="water-droplet-layer" aria-hidden="true">
      {droplets.map(([x, y, delay]) => (
        <span
          className="water-impact"
          key={`${x}-${y}`}
          style={{ left: `${x}%`, top: `${y}vh`, animationDelay: `-${delay}s` }}
        >
          <span className="water-drop" />
          <span className="water-ripple" />
          <span className="water-glow" />
        </span>
      ))}
    </div>
  );
}
