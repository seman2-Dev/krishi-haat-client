'use client';

import { useState } from 'react';
import { FarmIllustration } from '@/components/common/FarmIllustration';

/** Operator-supplied https image with a graceful fallback (broken/blocked URL -> illustration). Plain <img>: remote hosts are arbitrary. */
export function BatchImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) return <FarmIllustration className={className} />;
  // eslint-disable-next-line @next/next/no-img-element -- arbitrary operator image hosts; next/image would need a host allow-list
  return <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" className={className} onError={() => setFailed(true)} />;
}
