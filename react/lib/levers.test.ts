import assert from "node:assert/strict";
import { test } from "node:test";
import { grown, paidIn, race } from "./levers.ts";

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) <= Math.max(1, b * 1e-9), `${a} vs ${b}`);

test("with no return, money only adds up", () => {
  assert.equal(grown(10000, 0, 25), 3_000_000);
  assert.deepEqual(race({ monthly: 100, start: 25, stop: 35 }, { monthly: 100, start: 35, stop: 60 }, 0).at(-1), { x: 60, a: 12000, b: 30000 });
});
test("the race agrees with the closed formula, one month's growth apart", () => {
  const end = race({ monthly: 5000, start: 25, stop: 60 }, { monthly: 5000, start: 35, stop: 60 }, 11).at(-1)!;
  near(end.a, grown(5000, 11, 35) * 1.11 ** (1 / 12));
  near(end.b, grown(5000, 11, 25) * 1.11 ** (1 / 12));
});
test("ten early years beat twenty-five later ones at 11%, on less money", () => {
  const a = { monthly: 5000, start: 25, stop: 35 }, b = { monthly: 5000, start: 35, stop: 60 };
  const end = race(a, b, 11).at(-1)!;
  assert.ok(end.a > end.b && paidIn(a) < paidIn(b));
});
test("money due after 60 is not counted as paid in", () => {
  assert.equal(paidIn({ monthly: 1000, start: 50, stop: 70 }), 120000);
  assert.equal(paidIn({ monthly: 1000, start: 65, stop: 70 }), 0);
});
