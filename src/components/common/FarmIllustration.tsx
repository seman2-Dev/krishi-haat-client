/** Original inline SVG (field, sun, sprouts). Decorative. */
export function FarmIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Empty farm field with a young sprout" >
      <rect width="320" height="200" rx="16" fill="#f3efe2" />
      <circle cx="248" cy="52" r="26" fill="#f4a24c" />
      <path d="M0 140 Q80 110 160 135 T320 125 V200 H0Z" fill="#a9c490" />
      <path d="M0 165 Q90 140 170 160 T320 150 V200 H0Z" fill="#2d7a46" />
      <g stroke="#1f5130" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M70 175v-22" /><path d="M120 180v-18" /><path d="M200 178v-20" /><path d="M250 172v-18" />
      </g>
      <g fill="#1f5130"><path d="M70 153c0-8 6-12 14-12 0 8-6 12-14 12Z" /><path d="M120 162c0-7 5-10 12-10 0 7-5 10-12 10Z" /><path d="M200 158c0-7 5-10 12-10 0 7-5 10-12 10Z" /><path d="M250 154c0-7 5-10 12-10 0 7-5 10-12 10Z" /></g>
    </svg>
  );
}
