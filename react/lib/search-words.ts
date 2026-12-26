/**
 * Everyday words people type, and how to tell that an article or episode really talks about them.
 * `about` is what the result says it covers, `also` is what people might type, and `least` is how many
 * mentions it takes, so a passing word doesn't bring up a page that is about something else.
 */
type Word = { about: string; also: string; find: RegExp; least: number };

const WORDS: Word[] = [
  { about: "nominees", also: "nominee nomination nominate", find: /\bnomin(ee|at)/g, least: 1 },
  { about: "wills and passing money on", also: "will inheritance inherit heir succession estate legacy death", find: /\ba will\b|\bwills\b|inherit|legal heir|succession|estate plan/g, least: 2 },
  { about: "money and your partner", also: "wife husband spouse partner couple marriage family", find: /\bwife\b|\bwives\b|\bhusbands?\b|\bspouse|\bcouples?\b/g, least: 3 },
  { about: "term insurance", also: "term insurance life insurance plan cover", find: /term (insurance|plan|cover|policy)|life insurance/g, least: 2 },
  { about: "health insurance", also: "health insurance medical mediclaim hospital", find: /health (insurance|cover|policy)|mediclaim/g, least: 2 },
  { about: "provident fund", also: "epf pf epfo provident fund withdrawal", find: /\bepfo?\b|provident fund/g, least: 3 },
  { about: "NPS", also: "nps national pension system scheme", find: /\bnps\b|national pension/g, least: 2 },
  { about: "fixed deposits", also: "fd fds fixed deposit bank", find: /fixed deposits?|\bfds?\b/g, least: 3 },
  { about: "emergency fund", also: "emergency fund money rainy day contingency", find: /emergency (fund|money|corpus)|contingency fund/g, least: 2 },
  { about: "credit cards", also: "credit card debt", find: /credit cards?\b/g, least: 2 },
  { about: "careers", also: "career job work", find: /\bcareers?\b/g, least: 3 },
  { about: "teaching children about money", also: "kids children child teach", find: /\b(kids|children)\b[^.]{0,60}\bmoney\b|\bmoney\b[^.]{0,60}\b(kids|children)\b/g, least: 2 },
  { about: "market falls", also: "crash fall correction bear market mandi", find: /market (crash|fall|falls|correction)|\bcrash(es)?\b/g, least: 3 },
  { about: "inflation", also: "inflation rising prices mehngai", find: /\binflation\b/g, least: 4 },
  { about: "bonds", also: "bond bonds debt fixed income", find: /\bbonds?\b/g, least: 4 },
];

export function wordsFor(...texts: string[]) {
  const all = texts.join("\n").toLowerCase();
  const hit = WORDS.filter((w) => (all.match(w.find)?.length ?? 0) >= w.least);
  return hit.map(({ about, also }) => ({ about, also }));
}
