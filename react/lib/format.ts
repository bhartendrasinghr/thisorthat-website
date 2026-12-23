export const inr = (n: number, digits = 0) =>
  n.toLocaleString("en-IN", { maximumFractionDigits: digits });

/** 1.23 Cr, 45.6 L, 9,000: the short form used across the site's tools. */
export function shortINR(n: number) {
  const trim = (s: string) => s.replace(/\.?0+$/, "");
  if (n >= 1e7) return `${trim((n / 1e7).toFixed(2))} Cr`;
  if (n >= 1e5) return `${trim((n / 1e5).toFixed(2))} L`;
  return inr(Math.round(n));
}

/** Percentages always carry a sign, with a true minus. */
export const signed = (n: number) => `${n < 0 ? "\u2212" : "+"}${Math.abs(n).toFixed(1)}%`;

export const monthYear = (ts: number) =>
  new Date(ts).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" });
export const fullDate = (ts: number) =>
  new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

declare global {
  interface Window { totTrack?: (name: string, params?: Record<string, unknown>) => void }
}
export const track = (name: string, params: Record<string, unknown> = {}) => window.totTrack?.(name, params);
