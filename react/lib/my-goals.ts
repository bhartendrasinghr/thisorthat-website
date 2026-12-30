/** The sums behind "My goals". Everything is worked out from what the person typed. Rates are fractions. */
import { sipFor } from "./full-plan.ts";

export type Goal = { id: string; name: string; /** Price in today's rupees. */ cost: number; /** Needed by the end of this year. */ year: number; rise: number; growth: number; /** Emergency money: putting it off is never offered. */ soon?: boolean };
export type Holding = { id: string; name: string; value: number; /** Going in every month. */ monthly: number; goalId: string | null; /** At the last check-in, and what was added since. */ last: number; added: number };
export type Decision = { id: string; goalId: string; goal: string; delta: number; done: boolean };
export type Account = { goals: Goal[]; holdings: Holding[]; decisions: Decision[]; since: string | null };

export const EMPTY: Account = { goals: [], holdings: [], decisions: [], since: null };
export const MAX_YEARS = 45;

/** Whole months from now to the end of a year. */
export const monthsTo = (year: number, now: Date) => Math.max(0, (year - now.getFullYear()) * 12 + 11 - now.getMonth());
/** The site's usual starting assumption, by how far away the goal is. The person can change it. */
export const usualGrowth = (months: number) => (months <= 36 ? 0.065 : months <= 84 ? 0.09 : 0.1);

const pile = (yearly: number, months: number) => { const r = (1 + yearly) ** (1 / 12) - 1; return r === 0 ? months : ((1 + r) ** months - 1) / r; };

export type Working = { months: number; price: number; pot: number; monthly: number; fromPot: number; fromMonthly: number; reach: number; short: number; share: number; more: number };
export function work(g: Pick<Goal, "cost" | "year" | "rise" | "growth">, pot: number, monthly: number, now: Date): Working {
  const months = monthsTo(g.year, now), y = months / 12;
  const price = g.cost * (1 + g.rise) ** y;
  const fromPot = pot * (1 + g.growth) ** y, fromMonthly = monthly * pile(g.growth, months);
  const reach = fromPot + fromMonthly, short = Math.max(0, price - reach);
  // Within a rupee counts as covered, so rounding never leaves a goal a hair short.
  const need = months > 0 ? sipFor(g.cost, y, pot, g.growth, g.rise) : 0;
  return { months, price, pot, monthly, fromPot, fromMonthly, reach, short: short < 1 ? 0 : short, share: price > 0 ? reach / price : 1, more: Math.max(0, need - monthly) };
}

const sum = (list: Holding[], f: (h: Holding) => number) => list.reduce((a, h) => a + f(h), 0);
export const behind = (a: Account, goalId: string | null) => a.holdings.filter((h) => h.goalId === goalId);
export const workGoal = (a: Account, g: Goal, now: Date) => { const mine = behind(a, g.id); return work(g, sum(mine, (h) => h.value), sum(mine, (h) => h.monthly), now); };

/** Three single changes that would each cover the gap. They show size, not which to choose. */
export type Way = { kind: "more"; monthly: number; by: number } | { kind: "later"; year: number; by: number } | { kind: "smaller"; cost: number; by: number };
export function ways(g: Goal, w: Working, now: Date): Way[] {
  if (w.short === 0 || w.months === 0) return [];
  const out: Way[] = [];
  const monthly = Math.ceil((w.monthly + w.more) / 100) * 100;
  out.push({ kind: "more", monthly, by: monthly - w.monthly });
  if (!g.soon) for (let k = 1; k <= 15; k++) if (work({ ...g, year: g.year + k }, w.pot, w.monthly, now).short === 0) { out.push({ kind: "later", year: g.year + k, by: k }); break; }
  const cost = Math.floor((g.cost * w.share) / 1000) * 1000;
  if (cost > 0) out.push({ kind: "smaller", cost, by: g.cost - cost });
  return out;
}

export function changed(a: Account) {
  const last = sum(a.holdings, (h) => h.last), value = sum(a.holdings, (h) => h.value), added = sum(a.holdings, (h) => h.added);
  return { last, value, added, rest: value - last - added };
}

/** Ticking a decision off moves its amount onto the plan. The person has already done it themselves, elsewhere. */
export function carryOut(a: Account, id: string): Account {
  const d = a.decisions.find((x) => x.id === id);
  if (!d || d.done) return a;
  let left = d.delta;
  let holdings = a.holdings.map((h) => {
    if (h.goalId !== d.goalId || left === 0) return h;
    if (left > 0 && h.monthly === 0) return h;
    const take = Math.max(-h.monthly, left);
    left -= take;
    return { ...h, monthly: h.monthly + take };
  });
  if (left > 0 && a.goals.some((g) => g.id === d.goalId)) holdings = [...holdings, { id: nextId("h", holdings), name: `New money for ${d.goal}`, value: 0, monthly: left, goalId: d.goalId, last: 0, added: 0 }];
  return { ...a, holdings, decisions: a.decisions.map((x) => (x.id === id ? { ...x, done: true } : x)) };
}
/** Removing a goal frees its money rather than removing that too. */
export const dropGoal = (a: Account, id: string): Account => ({
  ...a, goals: a.goals.filter((g) => g.id !== id), holdings: a.holdings.map((h) => (h.goalId === id ? { ...h, goalId: null } : h)), decisions: a.decisions.filter((d) => d.goalId !== id || d.done),
});
export const nextId = (letter: string, list: { id: string }[]) => `${letter}${Math.max(0, ...list.map((x) => Number(x.id.slice(1)) || 0)) + 1}`;

/** A made-up family, dated from today so the preview never goes stale. */
export function sample(now: Date): Account {
  const y = now.getFullYear();
  const goal = (id: string, name: string, cost: number, ahead: number, rise: number, soon?: boolean): Goal => ({ id, name, cost, year: y + ahead, rise, growth: usualGrowth(monthsTo(y + ahead, now)), soon });
  const own = (id: string, name: string, value: number, monthly: number, goalId: string | null, last: number, added = monthly): Holding => ({ id, name, value, monthly, goalId, last, added });
  return {
    goals: [goal("g1", "Emergency money", 600_000, 1, 0.06, true), goal("g2", "Family trip", 320_000, 2, 0.06), goal("g3", "Home down payment", 2_500_000, 4, 0.07), goal("g4", "Daughter’s college", 2_500_000, 10, 0.1), goal("g5", "Retirement", 24_000_000, 24, 0.06)],
    holdings: [
      own("h1", "Bank deposit", 420_000, 12_000, "g1", 405_600), own("h2", "Savings account", 110_000, 10_000, "g2", 99_700),
      own("h3", "Debt fund", 800_000, 20_000, "g3", 775_200), own("h4", "Equity fund, college", 960_000, 15_000, "g4", 966_400),
      own("h5", "Provident fund", 2_200_000, 18_000, "g5", 2_167_500), own("h6", "Equity fund, retirement", 1_400_000, 25_000, "g5", 1_398_300),
      own("h7", "Gold", 240_000, 0, null, 236_500),
    ],
    decisions: [], since: new Date(y, now.getMonth(), 0).toLocaleDateString("en-IN", { day: "numeric", month: "long" }),
  };
}
