/** Row in fund-index.json: name, house, category, direct code, regular code, NAV. */
type Row = [string, number, number, string | null, string | null, number | null];
type RawIndex = { asOf: string; cats: string[]; houses: string[]; funds: Row[] };

export type Fund = { code: string; name: string; house: string; category: string; plans: string; haystack: string };

/** AMFI's labels carry long prefixes ("Income/Debt Oriented Schemes - Gilt Fund"). Keep the useful end. */
export const cleanCategory = (raw: string) => raw.replace(/^.*(?:Schemes?|\(ETFs\))\s+-\s+/i, "").replace(/\s*\/\s*/g, " / ").trim();

export function readIndex(raw: RawIndex) {
  const funds: Fund[] = raw.funds.flatMap(([name, h, c, direct, regular]) => {
    const code = direct || regular;
    if (!code) return [];
    const house = raw.houses[h];
    return [{
      code: String(code), name, house, category: cleanCategory(raw.cats[c]),
      plans: direct ? "Direct plan" : "Regular plan",
      haystack: `${name} ${house}`.toLowerCase(),
    }];
  });
  const counts = new Map<string, number>();
  for (const f of funds) counts.set(f.category, (counts.get(f.category) ?? 0) + 1);
  return { funds, categories: [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count) };
}
export type FundIndex = ReturnType<typeof readIndex>;

export function searchFunds(index: FundIndex, query: string, category: string | null) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length && !category) return [];
  return index.funds
    .filter((f) => (!category || f.category === category) && terms.every((t) => f.haystack.includes(t)))
    .slice(0, 200);
}

/** "Which is the best fund?" is advice. The page says so instead of answering. */
export const asksForAdvice = (q: string) => /\b(best|top|should i|which fund|recommend|buy)\b/i.test(q);
