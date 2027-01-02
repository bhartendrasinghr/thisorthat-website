import type { Fund } from "./fund-index";

export type Entry = { group: "Conversations" | "News" | "Articles" | "Tools" | "Research" | "Learn" | "Funds"; title: string; href: string; note?: string; words?: string; covers?: { about: string; also: string }[] };
export type Found = Entry & { why?: string };

export const PAGES: Entry[] = ([
  ["Conversations", "What’s your money worry?", "ask.html", "ask the show question worry guests said answer"],
  ["Tools", "The SIP Reality Check", "calc-sip-reality.html", "sip returns sensex range"],
  ["Tools", "Honest SIP", "calc-sip.html", "sip calculator corpus start early"],
  ["Tools", "The Crore Ladder", "calc-crore-ladder.html", "crore sip target"],
  ["Tools", "Become a Crorepati", "calc-crorepati.html", "crore invest save"],
  ["Tools", "Asset mix explorer", "asset-allocator.html", "allocation equity debt gold cash"],
  ["Tools", "Equity fund mix explorer", "calc-mf-portfolio.html", "mutual fund category mix large mid small"],
  ["Tools", "Real Retirement", "calc-retirement.html", "retirement calculator corpus inflation pension"],
  ["Tools", "3-Bucket Strategy", "calc-buckets.html", "three retirement buckets income"],
  ["Tools", "Systematic Withdrawal", "calc-swp.html", "swp retirement income"],
  ["Tools", "Big house, little cash", "calc-house-income.html", "reverse mortgage downsize smaller home parents senior citizen retirement income sell house rent out"],
  ["Tools", "Rent vs Buy", "calc-rentbuy.html", "home house rent or buy property"],
  ["Tools", "Home Loan Prepayment", "calc-prepay.html", "home loan emi prepay interest"],
  ["Tools", "Dream Home Plan", "calc-dreamhome.html", "home house afford emi down payment"],
  ["Tools", "Goal Planner", "calc-goal.html", "goal child education wedding"],
  ["Tools", "Your full financial plan", "calc-plan.html", "plan goals sip"],
  ["Tools", "Lifestyle Inflation", "calc-lifestyle.html", "lifestyle inflation savings rate"],
  ["Tools", "Rule of 72", "calc-rule72.html", "double money rate"],
  ["Tools", "How money grows", "wealth-levers.html", "save return time compounding levers"],
  ["Tools", "परिवार के लिए पैसों की लिस्ट", "hi-family-money-list.html", "hindi हिंदी family money list नॉमिनी वसीयत वारिस बैंक खाता खाते बीमा कागज"],
  ["Tools", "घर बड़ा है, पर हाथ में पैसे कम", "hi-house-income.html", "hindi हिंदी reverse mortgage रिवर्स मॉर्गेज किराया बुजुर्ग माता पिता पेंशन रिटायरमेंट"],
  ["Learn", "म्यूचुअल फंड कैसे काम करते हैं", "hi-mutual-funds.html", "hindi हिंदी mutual fund nav sip direct regular निवेश एसआईपी यूनिट"],
  ["Tools", "A money list for your family", "family-money-list.html", "nominee nomination will inheritance wife husband spouse partner bank accounts insurance papers print"],
  ["Tools", "Why did I buy this?", "why-i-bought-it.html", "reason write down investment notes journal diary sell hold review portfolio panic price fall"],
  ["Tools", "One money job a month", "one-money-job-a-month.html", "checklist to do list new year resolution 2027 plan yearly monthly routine habit calendar reminder start organise"],
  ["Tools", "Find money your family forgot", "find-forgotten-money.html", "unclaimed deposit deposits lost forgotten old bank account fd policy lic insurance claim udgam mitra iepf bima bharosa dividend share certificate epf pf provident fund uan inoperative father died death"],
  ["Tools", "Do you both know where the money is?", "do-you-both-know.html", "couple wife husband spouse partner marriage talk about money parents family check quiz ten questions joint account divorce"],
  ["Tools", "Check before you send money", "check-before-you-send-money.html", "scam fraud fake cheat whatsapp telegram group stock tips trading app upi id sebi check registered digital arrest police call 1930 cyber crime helpline"],
  ["Tools", "Money dates", "money-dates.html", "calendar due deadline tax return itr advance tax ppf gold bonds sgb rbi rule changes arn renewal"],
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
  ["News", "Mutual fund news", "news.html", "latest news today update sebi amfi rule change distributor amc"],
  ["Articles", "All articles", "articles.html", "articles essays writing notes"],
] as const).map(([group, title, href, words]) => ({ group, title, href, words }));

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Every word must appear. A word that starts a word counts for more than one found inside. */
export function score(query: string, text: string) {
  const t = norm(text);
  let total = 0;
  for (const w of norm(query).split(/\s+/).filter(Boolean)) {
    const at = t.indexOf(w);
    // "nominees" should still find "nominee".
    if (at < 0) { if (w.length > 3 && w.endsWith("s") && t.includes(w.slice(0, -1))) { total += 1; continue; } return 0; }
    total += at === 0 || new RegExp(`[^a-z0-9]${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(t) ? 3 : 1;
  }
  return total;
}

const LIMIT = { Conversations: 5, News: 3, Articles: 3, Tools: 3, Research: 3, Learn: 3, Funds: 4 };

/** How well one entry answers. What its title says counts for more than what it covers further in. */
function rate(query: string, e: Entry): { s: number; why?: string } {
  const named = score(query, `${e.title} ${e.note ?? ""}`);
  if (named) return { s: named + 100 };
  const c = e.covers?.find((x) => score(query, `${x.about} ${x.also}`) > 0);
  if (c) return { s: 50 + score(query, `${c.about} ${c.also}`), why: c.about };
  return { s: score(query, `${e.title} ${e.note ?? ""} ${e.words ?? ""}`) };
}

/** Results in groups, the best group first being conversations, as the show has the most to say. */
export function searchSite(query: string, entries: Entry[], funds: Fund[]): { group: Entry["group"]; items: Found[] }[] {
  if (query.trim().length < 2) return [];
  const best = (list: Entry[], n: number) => list
    .map((e) => ({ e, ...rate(query, e) }))
    .filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.e.title.length - b.e.title.length).slice(0, n).map((x): Found => ({ ...x.e, why: x.why }));
  return (Object.keys(LIMIT) as Entry["group"][]).map((group) => ({
    group,
    items: best(group === "Funds"
      ? funds.map((f) => ({ group, title: f.name, note: f.category, href: `funds.html?fund=${f.code}` }))
      : entries.filter((e) => e.group === group), LIMIT[group]),
  })).filter((g) => g.items.length > 0);
}
