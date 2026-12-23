/** The sums behind the planning calculators. Rates are fractions (0.12 is 12%) unless a name says Pct. */
export const monthlyRate = (annual: number) => (1 + annual) ** (1 / 12) - 1;

export type RetirementInput = {
  age: number; retireAt: number; lifespan: number; spend: number; saved: number; inflation: number; before: number; after: number;
};
export function retirement(i: RetirementInput) {
  const yearsToGo = Math.max(i.retireAt - i.age, 0);
  const yearsInRetirement = Math.max(i.lifespan - i.retireAt, 1);
  const spendThen = i.spend * (1 + i.inflation) ** yearsToGo;
  const r = monthlyRate(i.after);
  // Twelve withdrawals a year, each at the start of the month; spending rises once a year.
  const yearOfSpending = ((1 - (1 + r) ** -12) * (1 + r)) / r;
  const ratio = (1 + i.inflation) / (1 + i.after);
  const yearsSum = Math.abs(i.after - i.inflation) < 0.0001 ? yearsInRetirement : (1 - ratio ** yearsInRetirement) / (1 - ratio);
  const needed = spendThen * yearOfSpending * yearsSum;

  const savedThen = i.saved * (1 + i.before) ** yearsToGo;
  const gap = Math.max(needed - savedThen, 0);
  const m = monthlyRate(i.before);
  const months = yearsToGo * 12;
  const sip = months === 0 || gap === 0 ? 0 : (gap * m) / ((1 + m) ** months - 1);

  const path: { age: number; building?: number; spending?: number }[] = [];
  let balance = i.saved;
  for (let y = 0; y < yearsToGo; y++) {
    path.push({ age: i.age + y, building: balance });
    for (let k = 0; k < 12; k++) balance = balance * (1 + m) + sip;
  }
  const start = Math.max(needed, savedThen);
  path.push({ age: i.retireAt, building: start, spending: start });

  const years: { age: number; monthly: number; start: number; withdrawn: number; growth: number; end: number }[] = [];
  let monthly = spendThen;
  let left = needed;
  let actual = start;
  for (let y = 0; y < yearsInRetirement; y++) {
    const open = left;
    for (let k = 0; k < 12; k++) {
      left = (left - monthly) * (1 + r);
      actual = (actual - monthly) * (1 + r);
    }
    years.push({ age: i.retireAt + y, monthly, start: open, withdrawn: monthly * 12, growth: left - open + monthly * 12, end: left });
    path.push({ age: i.retireAt + y + 1, spending: Math.max(0, actual) });
    monthly *= 1 + i.inflation;
  }
  return { yearsToGo, yearsInRetirement, spendThen, needed, savedThen, gap, sip, putIn: sip * months + i.saved, path, years };
}

export function goalSip(goalToday: number, years: number, saved: number, ret: number, inflation: number) {
  const cost = goalToday * (1 + inflation) ** years;
  const savedThen = saved * (1 + ret) ** years;
  const m = monthlyRate(ret);
  const sip = Math.max(0, cost - savedThen) / (((1 + m) ** (years * 12) - 1) / m);
  return { cost, savedThen, sip };
}
export function goalPath(goalToday: number, years: number, saved: number, ret: number, inflation: number) {
  const { sip } = goalSip(goalToday, years, saved, ret, inflation);
  const m = monthlyRate(ret);
  let balance = saved;
  return Array.from({ length: years + 1 }, (_, y) => {
    if (y > 0) for (let k = 0; k < 12; k++) balance = balance * (1 + m) + sip;
    return { year: y, have: balance, cost: goalToday * (1 + inflation) ** y };
  });
}

/** Months until `start` plus a monthly amount reaches `target`, at a nominal annual rate in percent. */
export function monthsTo(target: number, monthly: number, annualPct: number, start: number) {
  if (start >= target) return 0;
  const i = annualPct / 1200;
  return Math.log((target + monthly / i) / (start + monthly / i)) / Math.log(1 + i);
}
export function balanceAfter(months: number, monthly: number, annualPct: number, start: number) {
  const i = annualPct / 1200;
  return start * (1 + i) ** months + (monthly * ((1 + i) ** months - 1)) / i;
}

export type LifestyleInput = { years: number; incomeThen: number; spendThen: number; incomeNow: number; spendNow: number; ret: number };
export function lifestyle(i: LifestyleInput) {
  const keptThen = Math.max(0, i.incomeThen - i.spendThen);
  const keptNow = Math.max(0, i.incomeNow - i.spendNow);
  const rateThen = (keptThen / i.incomeThen) * 100;
  const rateNow = (keptNow / i.incomeNow) * 100;
  const raise = i.incomeNow - i.incomeThen;
  const extraSpend = i.spendNow - i.spendThen;
  const leak = raise > 0 ? Math.max(0, Math.min(100, (extraSpend / raise) * 100)) : 0;
  const extraMonthly = Math.max(0, (rateThen / 100) * i.incomeNow - keptNow);
  // The gap opened gradually, so half of it is invested every month over the period.
  const m = monthlyRate(i.ret);
  let couldBe = 0;
  for (let k = 0; k < i.years * 12; k++) couldBe = (couldBe + extraMonthly / 2) * (1 + m);
  return { keptThen, keptNow, rateThen, rateNow, raise, extraSpend, leak, extraMonthly, couldBe };
}

export type DrawdownInput = { corpus: number; monthly: number; ret: number; inflation: number; stepUp: boolean };
export function drawdown(i: DrawdownInput, maxYears: number) {
  const r = monthlyRate(i.ret);
  const years: { year: number; withdrawn: number; growth: number; end: number }[] = [];
  let balance = i.corpus;
  let lasted = maxYears;
  let empty = false;
  for (let y = 0; y < maxYears && !empty; y++) {
    const monthly = i.stepUp ? i.monthly * (1 + i.inflation) ** y : i.monthly;
    const open = balance;
    let withdrawn = 0;
    for (let k = 0; k < 12; k++) {
      if (balance < monthly) {
        withdrawn += balance;
        balance = 0;
        empty = true;
        lasted = y + k / 12;
        break;
      }
      balance = (balance - monthly) * (1 + r);
      withdrawn += monthly;
    }
    years.push({ year: y + 1, withdrawn, growth: balance - open + withdrawn, end: balance });
  }
  return { years, lasted, empty };
}
/** The largest first-year monthly amount that lasts `target` years. */
export function mostThatLasts(i: Omit<DrawdownInput, "monthly">, target: number) {
  let lo = 0;
  let hi = i.corpus;
  for (let n = 0; n < 40; n++) {
    const mid = (lo + hi) / 2;
    if (mid < 1) break;
    const d = drawdown({ ...i, monthly: mid }, target + 1);
    if (!d.empty || d.lasted >= target) lo = mid;
    else hi = mid;
  }
  return lo;
}

export function emi(loan: number, annualPct: number, years: number) {
  if (loan <= 0) return 0;
  const i = annualPct / 1200;
  const f = (1 + i) ** (years * 12);
  return (loan * i * f) / (f - 1);
}
export type HomeInput = { income: number; multiple: number; downPct: number; years: number; ratePct: number };
export function home(i: HomeInput) {
  // Whole rupees, so 6500000 x 4.1 does not land a fraction under the figure it should show.
  const budget = Math.round(i.income * i.multiple);
  const down = Math.round((budget * i.downPct) / 100);
  const loan = budget - down;
  const monthly = emi(loan, i.ratePct, i.years);
  return { budget, down, loan, emi: monthly, interest: monthly * i.years * 12 - loan, share: (monthly / (i.income / 12)) * 100 };
}
