/** The "My portfolio" page: what a statement holds, and how it is grouped and drawn. Facts only, never a score. */
export type Kind = "equity" | "debt" | "hybrid";
export type Holding = {
  name: string; category: string; house: string; plan: "Regular" | "Direct"; kind: Kind;
  /** Value on the statement date, what those units cost, and the value one statement earlier. */
  value: number; cost: number; before: number;
  /** Money put in and taken out between the two statements. */
  added: number; out: number;
};
export type Lens = "kind" | "house" | "plan";
export type Group = { name: string; value: number; items: Holding[] };
export type Box = { x: number; y: number; w: number; h: number };

const row = (name: string, category: string, plan: Holding["plan"], kind: Kind, value: number, cost: number, before: number, added = 0, out = 0): Holding =>
  ({ name, category, house: name.split(" ")[0], plan, kind, value, cost, before, added, out });

/** Made up. No fund house or fund here is real. */
export const SAMPLE = {
  from: "31 October", to: "30 November", year: "2026",
  holdings: [
    row("Banyan Large Cap Fund", "Large cap", "Regular", "equity", 480000, 380000, 476000, 10000),
    row("Banyan Flexi Cap Fund", "Flexi cap", "Regular", "equity", 300000, 240000, 291500, 10000),
    row("Peepal Corporate Bond Fund", "Corporate bond", "Regular", "debt", 300000, 270000, 298300),
    row("Banyan Nifty 50 Index Fund", "Index", "Direct", "equity", 240000, 190000, 237200, 5000),
    row("Harbour Large Cap Fund", "Large cap", "Regular", "equity", 240000, 180000, 243100),
    row("Monsoon Balanced Advantage Fund", "Balanced advantage", "Regular", "hybrid", 240000, 200000, 238400),
    row("Monsoon Large Cap Fund", "Large cap", "Regular", "equity", 180000, 140000, 176900, 5000),
    row("Banyan Liquid Fund", "Liquid", "Direct", "debt", 180000, 170000, 199000, 0, 20000),
    row("Monsoon Small Cap Fund", "Small cap", "Direct", "equity", 120000, 80000, 117600, 5000),
    row("Harbour ELSS Tax Saver Fund", "ELSS", "Regular", "equity", 120000, 70000, 121400),
  ],
};

const KIND: Record<Kind, string> = { equity: "Equity funds", debt: "Debt funds", hybrid: "Hybrid funds" };
export const groupName = (h: Holding, lens: Lens) => lens === "kind" ? KIND[h.kind] : lens === "house" ? h.house : `${h.plan} plans`;
export const sum = (list: Holding[], key: "value" | "cost" | "before" | "added" | "out" = "value") => list.reduce((t, h) => t + h[key], 0);
/** What the fund's own price did to the holding: the change that is left after money in and out. */
export const priceMove = (h: Holding) => h.value - h.before - h.added + h.out;

export function groups(list: Holding[], lens: Lens): Group[] {
  const by = new Map<string, Holding[]>();
  for (const h of list) by.set(groupName(h, lens), [...(by.get(groupName(h, lens)) ?? []), h]);
  return [...by].map(([name, items]) => ({ name, value: sum(items), items: [...items].sort((a, b) => b.value - a.value) })).sort((a, b) => b.value - a.value);
}

/** 12.5%, 70%: one decimal place, and only when it is needed. */
export const share = (part: number, whole: number) => `${+((part / whole) * 100).toFixed(1)}%`;

/** Between the two statements: where the change in the total came from. The lines always add up. */
export function month(list: Holding[]) {
  const before = sum(list, "before"), now = sum(list), added = sum(list, "added"), out = sum(list, "out");
  return { before, now, added, out, addedIn: list.filter((h) => h.added).length, outOf: list.filter((h) => h.out).length, prices: now - before - added + out };
}

/** Splits a rectangle into boxes whose areas match the values (largest first), keeping them as square as it can. */
export function treemap(values: number[], area: Box): Box[] {
  const total = values.reduce((a, b) => a + b, 0), scale = (area.w * area.h) / total, out: Box[] = [];
  let { x, y, w, h } = area, i = 0;
  while (i < values.length) {
    const side = Math.min(w, h);
    const worst = (n: number) => {
      const strip = values.slice(i, i + n).map((v) => v * scale), all = strip.reduce((a, b) => a + b, 0), thick = all / side;
      return Math.max(...strip.map((a) => Math.max(thick / (a / thick), a / thick / thick)));
    };
    let n = 1;
    while (i + n < values.length && worst(n + 1) <= worst(n)) n++;
    const strip = values.slice(i, i + n).map((v) => v * scale), thick = strip.reduce((a, b) => a + b, 0) / side;
    let at = 0;
    for (const a of strip) {
      const len = a / thick;
      out.push(w >= h ? { x, y: y + at, w: thick, h: len } : { x: x + at, y, w: len, h: thick });
      at += len;
    }
    if (w >= h) { x += thick; w -= thick; } else { y += thick; h -= thick; }
    i += n;
  }
  return out;
}

/** The whole picture: groups side by side on a wide screen, one under the other on a phone, a block per fund inside each. */
export function layout(list: Group[], width: number, height: number, phone: boolean) {
  const gap = phone ? 14 : 12, label = phone ? 34 : 58, total = list.reduce((t, g) => t + g.value, 0);
  const room = (phone ? height - label * list.length : width) - gap * (list.length - 1);
  let at = 0;
  return list.map((g) => {
    const size = (g.value / total) * room;
    const area = phone ? { x: 0, y: at + label, w: width, h: size } : { x: at, y: label, w: size, h: height - label };
    const head = phone ? { x: 0, y: at, w: width } : { x: at, y: 0, w: size };
    at += size + gap + (phone ? label : 0);
    return { group: g, head, blocks: treemap(g.items.map((h) => h.value), area).map((box, i) => ({ holding: g.items[i], box })) };
  });
}
