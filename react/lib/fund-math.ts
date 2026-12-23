/**
 * Ported line for line from funds.html, which was itself checked by
 * build/verify_fund.py. A point is [UTC timestamp, NAV], oldest first.
 */
export type Point = [number, number];

export const DAY = 86_400_000;
/** SEBI (Jan 2025): education pages use market price data at least three months old. */
export const LAG_DAYS = 92;
export const lagCut = () => Date.now() - LAG_DAYS * DAY;

export function parseSeries(data: { date: string; nav: string }[], cut = lagCut()): Point[] {
  return data
    .map(({ date, nav }): Point => {
      const [d, m, y] = date.split("-").map(Number);
      return [Date.UTC(y, m - 1, d), Number.parseFloat(nav)];
    })
    .filter(([ts, nav]) => Number.isFinite(nav) && nav > 0 && ts <= cut)
    .sort((a, b) => a[0] - b[0]);
}

export function navOnOrBefore(pts: Point[], when: number): Point | null {
  let lo = 0;
  let hi = pts.length - 1;
  let best: Point | null = null;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (pts[mid][0] <= when) { best = pts[mid]; lo = mid + 1; } else hi = mid - 1;
  }
  return best;
}

const yearsBefore = (ts: number, years: number) => ts - Math.round(365.25 * years) * DAY;

/** Yearly compounded return over the last `years` (1 or more). Null if the fund is not that old. */
export function yearlyReturn(pts: Point[], years: number): number | null {
  const end = pts.at(-1);
  if (!end) return null;
  const start = navOnOrBefore(pts, yearsBefore(end[0], years));
  if (!start || start[0] >= end[0]) return null;
  const days = Math.round((end[0] - start[0]) / DAY);
  if (days < 300) return null;
  return ((end[1] / start[1]) ** (365.25 / days) - 1) * 100;
}

export function worstTwelveMonths(pts: Point[]) {
  let worst: { pct: number; from: number; to: number } | null = null;
  for (const [ts, nav] of pts) {
    const f = navOnOrBefore(pts, ts + 365 * DAY);
    if (!f || f[0] <= ts || (f[0] - ts) / DAY > 400) continue;
    const pct = (f[1] / nav - 1) * 100;
    if (!worst || pct < worst.pct) worst = { pct, from: ts, to: f[0] };
  }
  return worst;
}

export function deepestFall(pts: Point[]) {
  let peak = pts[0];
  let info: { pct: number; peak: number; trough: number; peakNav: number } | null = null;
  for (const p of pts) {
    if (p[1] > peak[1]) peak = p;
    const pct = (p[1] / peak[1] - 1) * 100;
    if (pct < (info?.pct ?? 0)) info = { pct, peak: peak[0], trough: p[0], peakNav: peak[1] };
  }
  if (!info) return null;
  const { trough, peakNav } = info;
  const back = pts.find((p) => p[0] > trough && p[1] >= peakNav);
  return {
    ...info,
    recovered: back ? back[0] : null,
    months: back ? Math.round((back[0] - trough) / DAY / 30.44) : null,
  };
}

function addMonth(ts: number) {
  // A SIP dated the 31st runs on the 30th in April and the 28th in February.
  const d = new Date(ts);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + 1;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return Date.UTC(y, m, Math.min(d.getUTCDate(), last));
}

function xirr(flows: Point[]): number | null {
  const d0 = flows[0][0];
  const npv = (r: number) => flows.reduce((t, [ts, cash]) => t + cash / (1 + r) ** ((ts - d0) / DAY / 365.25), 0);
  let lo = -0.9999;
  let hi = 10;
  if (npv(lo) < 0 || npv(hi) > 0) return null;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (npv(mid) > 0) lo = mid; else hi = mid;
  }
  return ((lo + hi) / 2) * 100;
}

export function sipReturn(pts: Point[], years: number, monthly = 10_000) {
  const end = pts.at(-1);
  if (!end) return null;
  const start = navOnOrBefore(pts, yearsBefore(end[0], years));
  if (!start) return null;
  const flows: Point[] = [];
  let units = 0;
  for (let d = start[0]; d < end[0]; d = addMonth(d)) {
    const p = navOnOrBefore(pts, d);
    if (p) { units += monthly / p[1]; flows.push([d, -monthly]); }
  }
  if (flows.length < 6) return null;
  const value = units * end[1];
  const pct = xirr([...flows, [end[0], value]]);
  return pct === null ? null : { pct, months: flows.length, invested: monthly * flows.length, value };
}

export function rollingWindows(pts: Point[], years: number) {
  const span = Math.round(365.25 * years);
  const out: number[] = [];
  for (const [ts, nav] of pts) {
    const f = navOnOrBefore(pts, ts + span * DAY);
    if (!f || f[0] <= ts) continue;
    const days = Math.round((f[0] - ts) / DAY);
    if (Math.abs(days - span) > 40) continue;
    out.push(((f[1] / nav) ** (365.25 / days) - 1) * 100);
  }
  if (out.length < 30) return null;
  out.sort((a, b) => a - b);
  return {
    count: out.length,
    low: out[0],
    high: out[out.length - 1],
    median: out[out.length >> 1],
    lossPct: (out.filter((r) => r < 0).length / out.length) * 100,
  };
}

/**
 * What 10,000 became, for one or two funds, over the last `years` (null = as far
 * back as both funds go). Thinned to about 260 points, always keeping both ends.
 */
export function growthOf10k(funds: Point[][], years: number | null) {
  const end = Math.min(...funds.map((p) => p.at(-1)![0]));
  const oldest = Math.max(...funds.map((p) => p[0][0]));
  const start = years === null ? oldest : yearsBefore(end, years);
  if (start < oldest) return null;
  const base = funds.map((p) => navOnOrBefore(p, start)![1]);
  const steps = Math.min(260, Math.round((end - start) / DAY));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const ts = start + Math.round(((end - start) / DAY) * (i / steps)) * DAY;
    const row: Record<string, unknown> = { date: new Date(ts) };
    funds.forEach((p, k) => { row[`f${k}`] = (navOnOrBefore(p, ts)![1] / base[k]) * 10_000; });
    return row;
  });
}
