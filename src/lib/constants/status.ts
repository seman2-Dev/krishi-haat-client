/**
 * One status -> label/tone map shared by every dashboard and page (PROJECT-SPEC section 6).
 * Tones map to token pairs that scripts/check-contrast.mjs verifies against WCAG AA.
 */
export type Tone = 'success' | 'info' | 'warning' | 'danger' | 'olive' | 'neutral' | 'accent';
export interface StatusMeta { label: string; tone: Tone }

export const BATCH_STATUS: Record<string, StatusMeta> = {
  open: { label: 'Open', tone: 'success' },
  dispatched: { label: 'Dispatched', tone: 'info' },
  delivered: { label: 'Delivered', tone: 'olive' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
};

/** `pending` is shown as "Awaiting payment" (decision I-7). */
export const ORDER_STATUS: Record<string, StatusMeta> = {
  pending: { label: 'Awaiting payment', tone: 'warning' },
  confirmed: { label: 'Confirmed', tone: 'success' },
  dispatched: { label: 'Dispatched', tone: 'info' },
  delivered: { label: 'Delivered', tone: 'olive' },
  failed: { label: 'Failed', tone: 'danger' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
};

export const PAYMENT_STATUS: Record<string, StatusMeta> = {
  unpaid: { label: 'Unpaid', tone: 'neutral' },
  paid: { label: 'Paid', tone: 'success' },
  refund_pending: { label: 'Refund pending', tone: 'warning' },
};

/** Ledger rows (payments collection). */
export const TRANSACTION_STATUS: Record<string, StatusMeta> = {
  VALID: { label: 'Valid', tone: 'success' },
  FAILED: { label: 'Failed', tone: 'danger' },
  CANCELLED: { label: 'Cancelled', tone: 'neutral' },
};

export const ROLE: Record<string, StatusMeta> = {
  user: { label: 'User', tone: 'olive' },
  operator: { label: 'Operator', tone: 'accent' },
  admin: { label: 'Admin', tone: 'info' },
};

export const VERIFICATION: Record<string, StatusMeta> = {
  verified: { label: 'Verified', tone: 'success' },
  unverified: { label: 'Awaiting verification', tone: 'warning' },
};

export const STATUS_MAPS = { batch: BATCH_STATUS, order: ORDER_STATUS, payment: PAYMENT_STATUS, transaction: TRANSACTION_STATUS, role: ROLE, verification: VERIFICATION } as const;
export type StatusKind = keyof typeof STATUS_MAPS;

/** Unknown values never crash a page: they render as a neutral badge with the raw value. */
export function statusMeta(kind: StatusKind, value: string): StatusMeta {
  return (STATUS_MAPS[kind] as Record<string, StatusMeta>)[value] ?? { label: value, tone: 'neutral' };
}
