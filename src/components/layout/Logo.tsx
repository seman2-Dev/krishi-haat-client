import Link from 'next/link';

/** Inline SVG mark (no external image) + wordmark. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link href="/" aria-label="KrishiHaat home" className={`inline-flex items-center gap-2 font-display text-xl font-bold text-primary ${className}`}>
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="16" fill="currentColor" />
        <path d="M16 25V13" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        <path d="M16 15c0-4 3-6 7-6 0 4-3 6-7 6Z" fill="#fff" />
        <path d="M16 19c0-3-2.5-5-6-5 0 3.200 2.500 5 6 5Z" fill="#fff" opacity=".85" />
      </svg>
      <span>KrishiHaat</span>
    </Link>
  );
}
