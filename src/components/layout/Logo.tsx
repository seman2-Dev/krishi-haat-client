import Link from 'next/link';

/** Inline SVG mark (no external image) + wordmark. */
export function Logo({ className = '', inverted = false }: { className?: string; inverted?: boolean }) {
  const leaf = inverted ? '#0e3019' : '#fdfbf6';
  return (
    <Link href="/" aria-label="KrishiHaat home" className={`group inline-flex items-center gap-2.5 font-display text-[1.28rem] font-semibold tracking-[-0.04em] ${inverted ? 'text-cream-50' : 'text-forest-900'} ${className}`}>
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <rect x="1" y="1" width="32" height="32" rx="11" fill="currentColor" />
        <path d="M17 27V14" stroke={leaf} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M17 17c0-5 4-8 9-8 0 5-4 8-9 8Z" fill={leaf} />
        <path d="M17 22c0-4-3-6-7-6 0 4 3 6 7 6Z" fill={leaf} opacity=".8" />
        <circle cx="17" cy="27" r="1.5" fill="#e07a1f" />
      </svg>
      <span>KrishiHaat</span>
    </Link>
  );
}
