import assert from "node:assert/strict";
import test from "node:test";
import { covers, houseIncome, reversePayment, type HouseInput } from "./house-income.ts";

const base: HouseInput = { house: 15_000_000, need: 40_000, smallerPct: 60, costPct: 10, interestPct: 6.5, rent: 15_000, emptyMonths: 1, lendPct: 60, lendMax: 10_000_000, loanPct: 10.5, loanYears: 15, children: 2 };

test("matches Bank of Baroda's own example: 80 lakh, 15 years, 10%, 19,302 a month", () => {
  assert.equal(Math.round(reversePayment(8_000_000, 10, 15)), 19_302);
});
test("the payments and their interest add up to what is owed", () => {
  const { reverse } = houseIncome(base);
  let balance = 0;
  for (let k = 0; k < 180; k++) balance = balance * (1 + 10.5 / 1200) + reverse.monthly;
  assert.ok(Math.abs(balance - reverse.owed) < 1);
  assert.ok(Math.abs(reverse.received + reverse.interest - reverse.owed) < 1);
});
test("the bank's limit holds for an expensive home", () => {
  const r = houseIncome({ ...base, house: 50_000_000 }).reverse;
  assert.equal(r.owed, 10_000_000);
  assert.equal(r.capped, true);
  assert.equal(houseIncome(base).reverse.capped, false);
});
test("moving counts the costs and never frees less than nothing", () => {
  const { move } = houseIncome(base);
  assert.equal(move.freed, 5_100_000);
  assert.equal(Math.round(move.monthly), 27_625);
  assert.equal(houseIncome({ ...base, smallerPct: 95 }).move.freed, 0);
});
test("empty months lower the rent", () => assert.equal(houseIncome(base).rent.monthly, 13_750));
test("a shortfall is never rounded up to the full need", () => {
  assert.equal(covers(39_900, 40_000), 99);
  assert.equal(covers(40_000, 40_000), 100);
  assert.equal(covers(90_000, 40_000), 100);
  assert.equal(covers(0, 40_000), 0);
});
test("no interest still works", () => assert.equal(reversePayment(1_800_000, 0, 15), 10_000));
