import assert from "node:assert/strict";
import { test } from "node:test";
import { balanceAfter, drawdown, emi, goalPath, goalSip, home, lifestyle, monthsTo, mostThatLasts, retirement } from "./plans.ts";

const near = (a: number, b: number, within: number) => assert.ok(Math.abs(a - b) <= within, `${a} is not within ${within} of ${b}`);
const plan = { age: 30, retireAt: 60, lifespan: 85, spend: 50_000, saved: 0, inflation: 0.06, before: 0.12, after: 0.08 };

test("retirement: the pot is exactly used up in the last year, and the monthly amount builds it", () => {
  const p = retirement(plan);
  near(p.years[p.years.length - 1].end, 0, 1);
  const saving = p.path.filter((x) => x.building != null);
  assert.equal(saving[saving.length - 1].age, 60);
  let pot = 0;
  for (let k = 0; k < 360; k++) pot = pot * 1.12 ** (1 / 12) + p.sip;
  near(pot, p.needed, 1);
});
test("retirement: equal return and inflation does not divide by zero", () => {
  near(retirement({ ...plan, after: 0.06 }).years[24].end, 0, 1);
});
test("retirement: enough saved already means nothing more to invest", () => {
  const p = retirement({ ...plan, saved: 50_000_000 });
  assert.equal(p.gap, 0);
  assert.equal(p.sip, 0);
});
test("goal: the monthly amount lands on the later price", () => {
  const path = goalPath(5_000_000, 10, 200_000, 0.1, 0.06);
  near(path[10].have, path[10].cost, 1);
  assert.equal(goalSip(100_000, 5, 1_000_000, 0.1, 0.06).sip, 0);
});
test("crorepati: the balance at the arrival month is the target", () => {
  near(balanceAfter(monthsTo(1e7, 25_000, 12, 100_000), 25_000, 12, 100_000), 1e7, 1);
  assert.equal(monthsTo(1e7, 25_000, 12, 1e7), 0);
});
test("lifestyle: 50,000 of a 60,000 raise spent is an 83% leak", () => {
  const p = lifestyle({ years: 5, incomeThen: 60_000, spendThen: 40_000, incomeNow: 120_000, spendNow: 90_000, ret: 0.11 });
  assert.equal(Math.round(p.leak), 83);
  assert.equal(Math.round(p.extraMonthly), 10_000);
});
test("withdrawals: the most that lasts really lasts, and a little more does not", () => {
  const i = { corpus: 1e7, ret: 0.1, inflation: 0.06, stepUp: true };
  const most = mostThatLasts(i, 30);
  assert.equal(drawdown({ ...i, monthly: most * 0.999 }, 30).empty, false);
  assert.equal(drawdown({ ...i, monthly: most * 1.01 }, 30).empty, true);
});
test("home: EMI pays the loan off, and prices are whole rupees", () => {
  let loan = 2_160_000;
  const m = emi(loan, 8.5, 20);
  for (let k = 0; k < 240; k++) loan = loan * (1 + 8.5 / 1200) - m;
  near(loan, 0, 1);
  assert.equal(home({ income: 6_500_000, multiple: 4.1, downPct: 40, years: 18, ratePct: 7.5 }).budget, 26_650_000);
});
