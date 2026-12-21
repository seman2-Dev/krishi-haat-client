/** Display helpers. Money/quantity maths shown in the UI is for DISPLAY only; the server computes every authoritative amount. */
const DHAKA = 'Asia/Dhaka';

export function formatBdt(amount: number): string {
  const hasFraction = Math.abs(amount % 1) > 1e-9;
  return `৳${amount.toLocaleString('en-US', { minimumFractionDigits: hasFraction ? 2 : 0, maximumFractionDigits: 2 })}`;
}
export const formatKg = (kg: number): string => `${kg.toLocaleString('en-US', { maximumFractionDigits: 2 })} kg`;

/** The harvest day is stored as midnight Dhaka, so it MUST be rendered in Asia/Dhaka (rendering in UTC would show the previous day). */
export function formatDhakaDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return new Intl.DateTimeFormat('en-GB', { timeZone: DHAKA, day: 'numeric', month: 'short', year: 'numeric' }).format(d);
}

/** Percentage of the batch already reserved (0-100, clamped). */
export function soldPercent(soldKg: number, totalKg: number): number {
  if (!(totalKg > 0)) return 0;
  return Math.min(100, Math.max(0, Math.round((soldKg / totalKg) * 100)));
}
