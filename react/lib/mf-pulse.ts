export type Kinds = { equity: number; debt: number; hybrid: number; passive: number; total: number };
export type HistoryMonth = { m: string } & Kinds;
export type SipMonth = { contribution: number | null; accounts: number | null; assets?: number | null };

/** The long history and the latest report are refreshed separately, so newer months can sit only in the report. */
export function joinMonths(history: HistoryMonth[], latest: ({ m_iso: string } & Kinds)[]): HistoryMonth[] {
  const by = new Map(history.map((r) => [r.m, r]));
  for (const { m_iso, equity, debt, hybrid, passive, total } of latest) by.set(m_iso.slice(0, 7), { m: m_iso.slice(0, 7), equity, debt, hybrid, passive, total });
  const all = [...by.values()].sort((a, b) => (a.m < b.m ? -1 : 1));
  // A missing month would let a chart draw two far-apart months side by side, so keep only the unbroken run up to the latest.
  let start = all.length - 1;
  while (start > 0 && next(all[start - 1].m) === all[start].m) start--;
  return all.slice(Math.max(0, start));
}
export const next = (m: string) => {
  const [y, n] = m.split("-").map(Number);
  return n === 12 ? `${y + 1}-01` : `${y}-${String(n + 1).padStart(2, "0")}`;
};

/** How many months in a row, up to the latest, more money came into equity funds than left. */
export function streak(rows: HistoryMonth[]) {
  let n = 0;
  while (n < rows.length && rows[rows.length - 1 - n].equity > 0) n++;
  return n;
}
export const sipSeries = (sip: Record<string, SipMonth>) =>
  Object.keys(sip).sort().flatMap((m) => (sip[m].contribution == null ? [] : [{ m, v: sip[m].contribution as number, accounts: sip[m].accounts, assets: sip[m].assets ?? null }]));

export const daysIn = (m: string) => new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0)).getUTCDate();
