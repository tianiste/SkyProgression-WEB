/**
 * An hourly rate for display. Whole numbers from 100 up, one decimal below that, and two significant digits under 1,
 * so a slow drop such as 0.0012 Flawless Amber/h reads as 0.0012 rather than 0 beside a positive coins/h.
 */
const WHOLE = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const ONE = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const SMALL = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 2 });

export function rateText(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "?";
  const a = Math.abs(n);
  if (a >= 100) return WHOLE.format(n);
  if (a >= 1 || a === 0) return ONE.format(n);
  return SMALL.format(n);
}
