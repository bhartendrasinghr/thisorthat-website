import { inr } from "./format.ts";

export type CheckRow = [symbol: string, name: string, listed: string, issue: number, listingDay: number | null, sinceIssue: number, perYear: number | null, nifty: number, ahead: number, fromListing: number | null, adjusted: string];
export type Ipo = {
  symbol: string; name: string; listed: string; issue: number; listingDay: number | null; sinceIssue: number;
  perYear: number | null; nifty: number; ahead: boolean; fromListing: number | null; adjusted: string; years: number;
};
const YEAR = 365.25 * 864e5;
const at = (d: string) => Date.parse(`${d}T00:00:00Z`);
export const day = at;

export function readChecker(data: { priced_at: string; rows: CheckRow[] }): Ipo[] {
  return data.rows.map(([symbol, name, listed, issue, listingDay, sinceIssue, perYear, nifty, ahead, fromListing, adjusted]) => {
    const years = (at(data.priced_at) - at(listed)) / YEAR;
    // A yearly rate means little for a company listed under a year ago.
    return { symbol, name, listed, issue, listingDay, sinceIssue, perYear: years >= 1 ? perYear : null, nifty, ahead: !!ahead, fromListing, adjusted, years };
  });
}

const share = (part: number, whole: number) => (whole ? Math.round((100 * part) / whole) : 0);
export function checkerStats(all: Ipo[]) {
  const withDay = all.filter((r) => r.listingDay != null), older = all.filter((r) => r.years >= 3);
  return {
    up: share(withDay.filter((r) => (r.listingDay as number) > 0).length, withDay.length),
    below: share(all.filter((r) => r.sinceIssue <= 0).length, all.length),
    ahead: share(all.filter((r) => r.ahead).length, all.length),
    olderAhead: share(older.filter((r) => r.ahead).length, older.length),
    older: older.length, noDay: all.length - withDay.length,
  };
}

export function findIpos(all: Ipo[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const starts = (r: Ipo) => r.symbol.toLowerCase().startsWith(q) || r.name.toLowerCase().startsWith(q);
  const hits = all.filter((r) => starts(r) || r.name.toLowerCase().includes(q));
  return [...hits.filter(starts), ...hits.filter((r) => !starts(r))].slice(0, 8);
}

export type CohortRow = { n: string; s: string; d: string; lc: number; p: number; r: number; c: number | null; v: number; ca: number | null };
export type Cohorts = { priced_at: string; pulled: string; years: Record<string, CohortRow[]> };

/** What Rs 1 lakh became, sorted into plain bands. */
export const BANDS: { label: string; has: (r: number) => boolean }[] = [
  { label: "Lost half or more", has: (r) => r <= -50 },
  { label: "Lost less than half", has: (r) => r > -50 && r < 0 },
  { label: "Up, but less than double", has: (r) => r >= 0 && r < 100 },
  { label: "Doubled or more", has: (r) => r >= 100 },
];
export function cohortStats(rows: CohortRow[]) {
  const sorted = rows.map((r) => r.r).sort((a, b) => a - b), n = sorted.length, mid = n >> 1;
  const median = !n ? 0 : n % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  return { n, up: sorted.filter((r) => r > 0).length, median, value: 1e5 * (1 + median / 100), bands: BANDS.map((b) => ({ label: b.label, n: sorted.filter(b.has).length })) };
}
/** What the same company would show if nobody restated the listing price for a split or bonus. */
export const unadjusted = (r: CohortRow) => (r.ca ? (r.p / (r.lc / r.ca) - 1) * 100 : r.r);

export const pct = (fraction: number | null, digits = 0) => fraction == null ? "No data" : signedPct(fraction * 100, digits);
export const signedPct = (n: number, digits = 1) => {
  const t = Math.abs(n).toFixed(digits);
  return `${Number(t) === 0 ? "" : n < 0 ? "\u2212" : "+"}${inrFixed(Number(t), digits)}%`;
};
const inrFixed = (n: number, digits: number) => n.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits });
/** Past ten times the money, a multiple is easier to read than a percentage. */
export const growth = (fraction: number) => (fraction >= 9 ? `${(fraction + 1).toFixed(0)} times` : pct(fraction));
export const rupees = (n: number) =>
  n >= 1e7 ? `\u20b9${(n / 1e7).toFixed(2)} crore` : n >= 1e5 ? `\u20b9${(n / 1e5).toFixed(2)} lakh` : `\u20b9${inr(Math.round(n))}`;
