import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';

export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="container-page grid place-items-center py-10 sm:py-14">
      <Card className="w-full max-w-lg">
        <CardContent className="space-y-5 p-6 pt-6 sm:p-8">
          <div className="space-y-1">
            <h1 className="text-h1 font-bold">{title}</h1>
            <p className="text-muted-foreground">{subtitle}</p>
          </div>
          {children}
          {footer ? <div className="border-t border-border pt-4 text-center text-sm text-muted-foreground">{footer}</div> : null}
        </CardContent>
      </Card>
    </div>
  );
}
