import { Badge } from '@/components/ui/badge';
import { statusMeta, type StatusKind } from '@/lib/constants/status';

/** Renders any batch/order/payment/transaction/role/verification value through the shared status map. */
export function StatusBadge({ kind, value, className }: { kind: StatusKind; value: string; className?: string }) {
  const m = statusMeta(kind, value);
  return <Badge tone={m.tone} className={className} data-status={`${kind}:${value}`}>{m.label}</Badge>;
}
