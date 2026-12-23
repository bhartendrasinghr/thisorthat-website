/** The sums behind the home, retirement-bucket and learning tools. */
import { emi, monthlyRate } from "./plans.ts";

export type RentBuyInput = {
  price: number; down: number; rent: number; years: number; loanPct: number; loanYears: number;
  growthPct: number; returnPct: number; stampPct: number; upkeep: number;
};
export const RENT_RISE = 0.06;

/**
 * Both people spend the same amount every month. Whoever has the cheaper month
 * invests the difference, the buyer included once the rent passes the EMI.
 */
export function rentOrBuy(i: RentBuyInput) {
  const down = Math.min(i.down, i.price);
  const loan = i.price - down;
  const monthly = emi(loan, i.loanPct, i.loanYears);
  const stamp = (i.price * i.stampPct) / 100;
  const m = monthlyRate(i.returnPct / 100);
  const owed = i.loanPct / 1200;
  let left = loan;
  let renter = down + stamp;
  let buyer = 0;
  let rentPaid = 0;
  let ownerPaid = down + stamp;
  const path = [{ year: 0, buy: i.price - loan, rent: renter }];
  for (let k = 0; k < i.years * 12; k++) {
    const rent = i.rent * (1 + RENT_RISE) ** Math.floor(k / 12);
    const paying = k < i.loanYears * 12 ? monthly : 0;
    const owner = paying + i.upkeep;
    left = paying ? Math.max(0, left * (1 + owed) - paying) : 0;
    rentPaid += rent;
    ownerPaid += owner;
    renter = (renter + Math.max(0, owner - rent)) * (1 + m);
    buyer = (buyer + Math.max(0, rent - owner)) * (1 + m);
    if ((k + 1) % 12 === 0) {
      const year = (k + 1) / 12;
      path.push({ year, buy: i.price * (1 + i.growthPct / 100) ** year - left + buyer, rent: renter });
    }
  }
  const last = path[path.length - 1];
  return { emi: monthly, stamp, loan, left, buy: last.buy, rent: last.rent, buyerInvested: buyer, house: last.buy + left - buyer, rentPaid, ownerPaid, path };
}

export type Extra = { monthly?: number; yearly?: number; now?: number };
/** Pays a loan down month by month. `months` is null when the EMI never clears it. */
export function payDown(loan: number, annualPct: number, emiAmount: number, extra: Extra = {}) {
  const r = annualPct / 1200;
  let left = Math.max(0, loan - (extra.now ?? 0));
  let interest = 0;
  let months = 0;
  const balance = [left];
  while (left > 0.5 && months < 1200) {
    months++;
    const due = left * r;
    let off = emiAmount - due + (extra.monthly ?? 0);
    if (months % 12 === 0) off += extra.yearly ?? 0;
    if (off <= 0) return { months: null, interest: Number.POSITIVE_INFINITY, balance };
    off = Math.min(off, left);
    interest += due;
    left -= off;
    if (left < 0.5) left = 0;
    balance.push(left);
  }
  return { months: left > 0 ? null : months, interest, balance };
}
export const emiForMonths = (loan: number, annualPct: number, months: number) => emi(loan, annualPct, months / 12);
export function monthsForEmi(loan: number, annualPct: number, emiAmount: number) {
  const r = annualPct / 1200;
  return emiAmount <= loan * r ? null : -Math.log(1 - (loan * r) / emiAmount) / Math.log(1 + r);
}
/** Three ways to clear the loan in `months`: more every month, once a year, or one amount today. */
export function waysToClear(loan: number, annualPct: number, emiAmount: number, months: number) {
  const r = annualPct / 1200;
  const monthly = Math.max(0, emiForMonths(loan, annualPct, months) - emiAmount);
  const now = Math.min(loan, Math.max(0, loan - (emiAmount * (1 - (1 + r) ** -months)) / r));
  let lo = 0;
  let hi = loan;
  for (let n = 0; n < 50; n++) {
    const mid = (lo + hi) / 2;
    if ((payDown(loan, annualPct, emiAmount, { yearly: mid }).months ?? 9999) > months) lo = mid;
    else hi = mid;
  }
  return { monthly, yearly: hi, now };
}

export type BucketInput = {
  retireAt: number; until: number; corpus: number; spend: number; inflation: number;
  firstYears: number; firstPct: number; nextYears: number; nextPct: number; restPct: number;
  income: number; earnUntil: number; incomeGrowth: number;
};
export type BucketYear = { age: number; spend: number; income: number; drawn: number; first: number; next: number; rest: number; toNext: number; toFirst: number };

/** Year by year: spend from the first bucket, let all three grow, then refill downwards. */
export function buckets(p: BucketInput) {
  const years = p.until - p.retireAt + 1;
  const spend: number[] = [];
  const income: number[] = [];
  for (let i = 0; i < years; i++) {
    spend.push(p.spend * 12 * (1 + p.inflation / 100) ** i);
    income.push(p.income > 0 && p.retireAt + i < p.earnUntil ? p.income * 12 * (1 + p.incomeGrowth / 100) ** i : 0);
  }
  const need = (i: number) => (i < years ? Math.max(0, spend[i] - income[i]) : 0);
  const targets = (i: number) => {
    let first = 0;
    let next = 0;
    for (let k = i; k < i + p.firstYears; k++) first += need(k);
    for (let k = i + p.firstYears; k < i + p.firstYears + p.nextYears; k++) next += need(k);
    return [first, next];
  };
  const [t1, t2] = targets(0);
  let first = Math.min(p.corpus, t1);
  let next = Math.min(p.corpus - first, t2);
  let rest = Math.max(0, p.corpus - first - next);
  const dayOne = { first, next, rest, wanted: t1 + t2, full: first >= t1 - 1 && next >= t2 - 1 };
  const rows: BucketYear[] = [];
  let runsOut: number | null = null;
  for (let i = 0; i < years; i++) {
    const age = p.retireAt + i;
    let due = need(i);
    const a = Math.min(first, due); first -= a; due -= a;
    const b = Math.min(next, due); next -= b; due -= b;
    const c = Math.min(rest, due); rest -= c; due -= c;
    if (due > 1) {
      runsOut = age;
      rows.push({ age, spend: spend[i], income: income[i], drawn: need(i) - due, first: 0, next: 0, rest: 0, toNext: 0, toFirst: 0 });
      break;
    }
    rest += Math.max(0, income[i] - spend[i]);
    first *= 1 + p.firstPct / 100;
    next *= 1 + p.nextPct / 100;
    rest *= 1 + p.restPct / 100;
    const [n1, n2] = targets(i + 1);
    let toNext = 0;
    let toFirst = 0;
    if (next < n2) { toNext = Math.min(rest, n2 - next); next += toNext; rest -= toNext; }
    if (first < n1) {
      const m2 = Math.min(next, n1 - first); first += m2; next -= m2;
      const m3 = Math.min(rest, Math.max(0, n1 - first)); first += m3; rest -= m3;
      toFirst = m2 + m3;
    }
    rows.push({ age, spend: spend[i], income: income[i], drawn: need(i), first, next, rest, toNext, toFirst });
  }
  return { rows, dayOne, runsOut, left: runsOut === null ? first + next + rest : 0 };
}
/** The smallest value of one input that makes the plan last, or null if none does. */
export function smallestThatLasts(p: BucketInput, key: "corpus" | "income") {
  const lasts = (x: number) => buckets({ ...p, [key]: x }).runsOut === null;
  let hi = Math.max(p.spend * 24, p[key] * 2, 20_000);
  for (let n = 0; n < 24 && !lasts(hi); n++) hi *= 2;
  if (!lasts(hi)) return null;
  let lo = 0;
  for (let n = 0; n < 60; n++) {
    const mid = (lo + hi) / 2;
    if (lasts(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}

/** What to put in to reach `target`: every month, or once today. */
export function priceOf(target: number, years: number, annualPct: number, once: boolean) {
  if (once) return target / (1 + annualPct / 100) ** years;
  const i = annualPct / 1200;
  return (target * i) / ((1 + i) ** (years * 12) - 1);
}
export const yearsToDouble = (pct: number) => Math.log(2) / Math.log(1 + pct / 100);
