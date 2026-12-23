import assert from "node:assert/strict";
import { test } from "node:test";
import { buckets, emiForMonths, monthsForEmi, payDown, priceOf, rentOrBuy, smallestThatLasts, waysToClear, yearsToDouble } from "./plans-more.ts";

const near = (a: number, b: number, within: number) => assert.ok(Math.abs(a - b) <= within, `${a} is not within ${within} of ${b}`);
const flat = { price: 10_000_000, down: 2_000_000, rent: 35_000, years: 10, loanPct: 8.5, loanYears: 20, growthPct: 5, returnPct: 11, stampPct: 7, upkeep: 5_000 };

test("rent or buy: the loan is gone at the end of its term and the EMI stops", () => {
  const p = rentOrBuy({ ...flat, years: 25 });
  near(p.left, 0, 1);
  near(p.ownerPaid, 2_700_000 + p.emi * 240 + 5_000 * 300, 1);
});
test("rent or buy: the buyer invests the difference once rent costs more", () => {
  assert.equal(rentOrBuy(flat).buyerInvested, 0);
  assert.ok(rentOrBuy({ ...flat, rent: 90_000 }).buyerInvested > 0);
});
test("loan: the EMI for a term clears in that term, and extra money clears it sooner", () => {
  const e = emiForMonths(4_000_000, 8.5, 216);
  assert.equal(payDown(4_000_000, 8.5, e).months, 216);
  near(monthsForEmi(4_000_000, 8.5, e) ?? 0, 216, 0.001);
  assert.ok((payDown(4_000_000, 8.5, e, { monthly: 5_000 }).months ?? 999) < 216);
  assert.equal(payDown(4_000_000, 8.5, 20_000).months, null);
});
test("loan: all three ways clear it by the date asked for", () => {
  const e = emiForMonths(4_000_000, 8.5, 216);
  const w = waysToClear(4_000_000, 8.5, e, 120);
  for (const x of [{ monthly: w.monthly }, { yearly: w.yearly }, { now: w.now }]) near(payDown(4_000_000, 8.5, e, x).months ?? 999, 120, 1);
});
const plan = { retireAt: 60, until: 90, corpus: 30_000_000, spend: 100_000, inflation: 6, firstYears: 3, firstPct: 6, nextYears: 7, nextPct: 8, restPct: 12, income: 0, earnUntil: 67, incomeGrowth: 0 };
test("buckets: the smallest corpus that lasts is the line between lasting and not", () => {
  const c = smallestThatLasts(plan, "corpus") ?? 0;
  assert.equal(buckets({ ...plan, corpus: c + 10 }).runsOut, null);
  assert.notEqual(buckets({ ...plan, corpus: c * 0.98 }).runsOut, null);
});
test("ladder and doubling", () => {
  const sip = priceOf(10_000_000, 20, 12, false);
  let pot = 0;
  for (let k = 0; k < 240; k++) pot = pot * 1.01 + sip;
  near(pot, 10_000_000, 1);
  near(1.08 ** yearsToDouble(8), 2, 1e-9);
});
