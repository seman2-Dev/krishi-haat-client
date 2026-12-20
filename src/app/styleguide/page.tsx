import { notFound } from 'next/navigation';
import { StyleguideView } from './StyleguideView';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Styleguide', robots: { index: false } };

/** Dev/QA page. Disabled (404) unless ENABLE_STYLEGUIDE=true is set at runtime. */
export default function StyleguidePage() {
  if (process.env.ENABLE_STYLEGUIDE !== 'true') notFound();
  return <StyleguideView />;
}
