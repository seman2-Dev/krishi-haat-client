import Link from 'next/link';
import { FarmIllustration } from '@/components/common/FarmIllustration';
import { Button } from '@/components/ui/button';

export const metadata = { title: 'Page not found' };
export default function NotFound() {
  return (
    <main id="main" className="container-page grid min-h-screen place-items-center py-16">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <FarmIllustration className="w-full max-w-xs" />
        <p className="text-sm font-bold uppercase tracking-wide text-accent">Error 404</p>
        <h1 className="text-h1 font-bold">This field is empty</h1>
        <p className="text-muted-foreground">The page you are looking for does not exist or has moved.</p>
        <Button asChild size="lg"><Link href="/">Back to Home</Link></Button>
      </div>
    </main>
  );
}
