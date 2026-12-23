/** The sums behind the full financial plan. Shapes match what the plain-HTML page saved, so old plans and shared links still open. */
export type GoalType = "retirement" | "education" | "home" | "car" | "vacation" | "emergency" | "custom";
export type Goal = {
  id: string; type: GoalType; name: string;
  /** Cost in today's rupees. */
  target: number; years: number;
  /** Savings already set aside for this goal, and the monthly SIP already running for it. */
  allocated: number; sip: number;
  /** Yearly price rise as a fraction. Null means the usual one for this kind of goal. */
  inf: number | null;
  must: boolean;
  /** Retirement only: the pot as a multiple of a year's spending. */
  mult: number;
};
export type Plan = {
  income: number; expHousehold: number; expEmi: number; expYearly: number; expInsurance: number; emiEndYears: number;
  age: number; retireAge: number; pot: number; termCover: number; healthCover: number;
  /** Yearly returns as fractions: over seven years, three to seven, and under three. */
  ret: number; retMid: number; retShort: number;
  inf: number; salaryGrowth: number; goals: Goal[];
};

export const START: Plan = {
  income: 150_000, expHousehold: 60_000, expEmi: 25_000, expYearly: 60_000, expInsurance: 60_000, emiEndYears: 0,
  age: 35, retireAge: 60, pot: 0, termCover: 0, healthCover: 0, ret: 0.1, retMid: 0.09, retShort: 0.065, inf: 0.06, salaryGrowth: 0.08,
  goals: [
    { id: "g1", type: "retirement", name: "Retirement", target: 21_000_000, years: 25, allocated: 0, sip: 0, inf: null, must: true, mult: 25 },
    { id: "g2", type: "emergency", name: "Emergency fund", target: 570_000, years: 2, allocated: 0, sip: 0, inf: null, must: true, mult: 25 },
  ],
};

const TYPES: GoalType[] = ["retirement", "education", "home", "car", "vacation", "emergency", "custom"];
const num = (v: unknown, fallback: number, lo = 0, hi = 1e12) => {
  const n = typeof v === "number" ? v : Number.NaN;
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
};

/** Reads a saved or shared plan, whatever its age. Anything missing or odd falls back to the starting value. */
export function readPlan(raw: unknown): Plan | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  // The first version kept all spending in one number.
  const old = r.expenses !== undefined && r.expHousehold === undefined;
  const goals: Record<string, unknown>[] = Array.isArray(r.goals) ? (r.goals as Record<string, unknown>[]).filter((g) => g && typeof g === "object").slice(0, 30) : START.goals;
  const p: Plan = {
    income: num(r.income, START.income),
    expHousehold: num(old ? r.expenses : r.expHousehold, START.expHousehold),
    expEmi: old ? 0 : num(r.expEmi, START.expEmi),
    expYearly: old ? 0 : num(r.expYearly, START.expYearly),
    expInsurance: old ? 0 : num(r.expInsurance, START.expInsurance),
    emiEndYears: Math.round(num(r.emiEndYears, 0, 0, 30)),
    age: Math.round(num(r.age, START.age, 18, 79)), retireAge: Math.round(num(r.retireAge, START.retireAge, 19, 90)),
    pot: num(r.pot, 0), termCover: num(r.termCover, 0), healthCover: num(r.healthCover, 0),
    ret: num(r.ret, START.ret, 0, 0.3), retMid: num(r.retMid, START.retMid, 0, 0.3), retShort: num(r.retShort, START.retShort, 0, 0.3),
    inf: num(r.inf, START.inf, 0, 0.2), salaryGrowth: num(r.salaryGrowth, START.salaryGrowth, 0, 0.3),
    goals: goals.map((g, i) => {
      const type = TYPES.includes(g.type as GoalType) ? (g.type as GoalType) : "custom";
      return {
        id: `g${i + 1}`, type, name: String(g.name ?? "Goal").slice(0, 80), target: num(g.target, 0), years: Math.round(num(g.years, 5, 0, 60)),
        allocated: num(g.allocated ?? g.corpus, 0), sip: num(g.sip, 0), inf: g.inf == null ? null : num(g.inf, 0.06, 0, 0.2),
        must: typeof g.must === "boolean" ? g.must : type === "retirement" || type === "emergency", mult: Math.round(num(g.mult, 25, 10, 40)),
      };
    }),
  };
  return settle(p);
}

/** Yearly bills are spread over twelve months. */
export const monthlySpend = (p: Plan) => p.expHousehold + p.expEmi + (p.expYearly + p.expInsurance) / 12;
const retiredSpend = (p: Plan) => p.expHousehold + (p.expYearly + p.expInsurance) / 12;

/** Retirement is never typed in. Its date comes from the ages and its size from the spending, without EMIs. */
export function settle(p: Plan): Plan {
  const retireAge = Math.max(p.age + 1, p.retireAge);
  return {
    ...p, retireAge,
    goals: p.goals.map((g) => (g.type === "retirement" ? { ...g, years: retireAge - p.age, target: Math.round(retiredSpend(p) * 12 * g.mult) } : g)),
  };
}

const PRICE_RISE: Partial<Record<GoalType, number>> = { education: 0.1, car: 0.04, home: 0.07 };
export const priceRise = (p: Plan, g: Goal) => g.inf ?? PRICE_RISE[g.type] ?? p.inf;
export const rateFor = (p: Plan, years: number) => (years <= 3 ? p.retShort : years <= 7 ? p.retMid : p.ret);

const monthly = (yearly: number) => (1 + yearly) ** (1 / 12) - 1;
/** What ₹1 a month, paid at each month's end, grows to. */
const pile = (yearly: number, months: number) => { const r = monthly(yearly); return r === 0 ? months : ((1 + r) ** months - 1) / r; };

export function sipFor(target: number, years: number, allocated: number, rate: number, rise: number) {
  if (years <= 0) return Math.max(0, target - allocated);
  const gap = Math.max(0, target * (1 + rise) ** years - allocated * (1 + rate) ** years);
  return gap / pile(rate, years * 12);
}
/** The same, for payments that go up once a year. */
function pileRising(years: number, rate: number, growth: number) {
  const r = monthly(rate);
  let total = 0, pay = 1;
  for (let m = 0; m < years * 12; m++) {
    if (m > 0 && m % 12 === 0) pay *= 1 + growth;
    total = total * (1 + r) + pay;
  }
  return total;
}

export type Move = { goal: Goal; kind: "later" | "smaller"; frees: number };
export function workOut(p: Plan) {
  const spend = monthlySpend(p);
  const free = Math.max(0, p.income - spend);
  const goals = p.goals.map((g) => {
    const rate = rateFor(p, g.years), rise = priceRise(p, g);
    const sip = sipFor(g.target, g.years, g.allocated, rate, rise);
    const existing = Math.min(g.sip, sip);
    const rising = g.years > 0 ? (sip * pile(rate, g.years * 12)) / pileRising(g.years, rate, p.salaryGrowth) : sip;
    return { goal: g, rate, rise, future: g.target * (1 + rise) ** g.years, sip, existing, more: sip - existing, rising };
  });
  const sum = (f: (g: (typeof goals)[number]) => number) => goals.reduce((a, g) => a + f(g), 0);
  const need = sum((g) => g.sip);
  const mustNeed = sum((g) => (g.goal.must ? g.sip : 0));
  let left = free - mustNeed;
  const flexible = goals.filter((g) => !g.goal.must).map((g) => {
    const fits = g.sip <= left + 0.5;
    if (fits) left -= g.sip;
    return { name: g.goal.name, fits };
  });
  const moves: Move[] = p.goals.flatMap((g): Move[] => {
    const rise = priceRise(p, g);
    const now = sipFor(g.target, g.years, g.allocated, rateFor(p, g.years), rise);
    const later = now - sipFor(g.target, g.years + 5, g.allocated, rateFor(p, g.years + 5), rise);
    const smaller = now - sipFor(g.target * 0.75, g.years, g.allocated, rateFor(p, g.years), rise);
    // Putting off an emergency fund defeats its purpose, so that is never offered.
    return [...(g.type === "emergency" ? [] : [{ goal: g, kind: "later" as const, frees: later }]), { goal: g, kind: "smaller", frees: smaller }];
  });
  const far = Math.min(40, Math.max(0, ...p.goals.map((g) => g.years)));
  const rows = Array.from({ length: far }, (_, i) => i + 1).map((y) => ({
    x: y,
    // A goal leaves the pile once its year has passed: the money has been used.
    total: goals.reduce((a, g) => (y > g.goal.years ? a : a + g.goal.allocated * (1 + g.rate) ** y + g.sip * pile(g.rate, y * 12)), 0),
  }));
  const allocated = sum((g) => g.goal.allocated);
  return {
    spend, free, goals, need, mustNeed, flexible, allocated, idle: p.pot - allocated,
    existing: sum((g) => g.existing), rising: sum((g) => g.rising),
    moves: moves.filter((m) => m.frees > 100).sort((a, b) => b.frees - a.frees).slice(0, 3),
    rows: far >= 2 ? [{ x: 0, total: allocated }, ...rows] : [],
    state: !p.goals.length ? "empty" as const : free <= 0 ? "nothing" as const : need <= free ? "fits" as const : need <= free * 1.15 ? "close" as const : "far" as const,
  };
}

const bytes = (s: string) => new TextEncoder().encode(s);
export const packPlan = (p: Plan) => btoa(Array.from(bytes(JSON.stringify(p)), (b) => String.fromCharCode(b)).join(""));
export function unpackPlan(text: string): Plan | null {
  try { return readPlan(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(text), (c) => c.charCodeAt(0))))); } catch { return null; }
}
