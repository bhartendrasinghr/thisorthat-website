import type { Fund } from "./fund-index";

export type Entry = { group: "Conversations" | "Articles" | "Tools" | "Research" | "Learn" | "Funds"; title: string; href: string; note?: string; words?: string };

export const PAGES: Entry[] = ([
  ["Conversations", "What’s your money worry?", "ask.html", "ask the show question worry guests said answer"],
  ["Tools", "The SIP Reality Check", "calc-sip-reality.html", "sip returns sensex range"],
  ["Tools", "Honest SIP", "calc-sip.html", "sip calculator corpus start early"],
  ["Tools", "The Crore Ladder", "calc-crore-ladder.html", "crore sip target"],
  ["Tools", "Become a Crorepati", "calc-crorepati.html", "crore invest save"],
  ["Tools", "Asset mix explorer", "asset-allocator.html", "allocation equity debt gold cash"],
  ["Tools", "Equity fund mix explorer", "calc-mf-portfolio.html", "mutual fund category mix large mid small"],
  ["Tools", "Real Retirement", "calc-retirement.html", "retirement calculator corpus inflation"],
  ["Tools", "3-Bucket Strategy", "calc-buckets.html", "three retirement buckets income"],
  ["Tools", "Systematic Withdrawal", "calc-swp.html", "swp retirement income"],
  ["Tools", "Rent vs Buy", "calc-rentbuy.html", "home house rent or buy property"],
  ["Tools", "Home Loan Prepayment", "calc-prepay.html", "home loan emi prepay interest"],
  ["Tools", "Dream Home Plan", "calc-dreamhome.html", "home house afford emi down payment"],
  ["Tools", "Goal Planner", "calc-goal.html", "goal child education wedding"],
  ["Tools", "Your full financial plan", "calc-plan.html", "plan goals sip"],
  ["Tools", "Lifestyle Inflation", "calc-lifestyle.html", "lifestyle inflation savings rate"],
  ["Tools", "Rule of 72", "calc-rule72.html", "double money rate"],
  ["Tools", "How money grows", "wealth-levers.html", "save return time compounding levers"],
  ["Tools", "Money dates", "money-dates.html", "calendar due deadline tax return itr advance tax ppf gold bonds sgb rbi budget rule changes arn renewal"],
  ["Research", "Market Pulse", "market-pulse.html", "oil rupee rates inflation repo market"],
  ["Research", "Mutual Fund Industry Pulse", "mf-pulse.html", "amfi aum sip flows industry"],
  ["Research", "How did your IPO do?", "ipo-checker.html", "ipo listing nse study"],
  ["Research", "Every IPO since 2021", "ipo-tracker.html", "ipo tracker mainboard listing"],
  ["Research", "Category Compass", "category-compass.html", "category valuation price to book flexi mid small large cap"],
  ["Research", "The quiet army", "quiet-army.html", "mutual fund distributors report mfd deloitte"],
  ["Learn", "Where you can put your money", "asset-classes.html", "asset classes gold real estate crypto debt equity"],
  ["Learn", "Understanding your mutual funds", "understanding-mutual-funds.html", "sebi categories benchmark mutual fund"],
  ["Learn", "Ways to invest in equity", "ways-to-invest-in-equity.html", "shares ipo pms aif esop unlisted global investing"],
  ["Learn", "Multi cap or flexi cap?", "multicap-vs-flexicap.html", "multicap flexicap mutual fund"],
  ["Articles", "All articles", "articles.html", "articles essays writing notes"],
] as const).map(([group, title, href, words]) => ({ group, title, href, words }));

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Every word must appear. A word that starts a word counts for more than one found inside. */
export function score(query: string, text: string) {
  const t = norm(text);
  let total = 0;
  for (const w of norm(query).split(/\s+/).filter(Boolean)) {
    const at = t.indexOf(w);
    if (at < 0) return 0;
    total += at === 0 || new RegExp(`[^a-z0-9]${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(t) ? 3 : 1;
  }
  return total;
}

const LIMIT = { Conversations: 5, Articles: 3, Tools: 3, Research: 3, Learn: 3, Funds: 4 };

/** Results in groups, the best group first being conversations, as the show has the most to say. */
export function searchSite(query: string, entries: Entry[], funds: Fund[]) {
  if (query.trim().length < 2) return [];
  const best = <T extends Entry>(list: T[], n: number) => list
    .map((e) => ({ e, s: score(query, `${e.title} ${e.note ?? ""} ${e.words ?? ""}`) }))
    .filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.e.title.length - b.e.title.length).slice(0, n).map((x) => x.e);
  return (Object.keys(LIMIT) as Entry["group"][]).map((group) => ({
    group,
    items: best(group === "Funds"
      ? funds.map((f) => ({ group, title: f.name, note: f.category, href: `funds.html?fund=${f.code}` }))
      : entries.filter((e) => e.group === group), LIMIT[group]),
  })).filter((g) => g.items.length > 0);
}
