import assert from "node:assert/strict";
import { test } from "node:test";
import { behind, carryOut, changed, dropGoal, EMPTY, monthsTo, sample, ways, work, workGoal } from "./my-goals.ts";

const now = new Date(2026, 11, 30);
const a = sample(now);
const g = (id: string) => a.goals.find((x) => x.id === id)!;

test("months run to the end of the goal's year, and never go negative", () => {
  assert.equal(monthsTo(2027, now), 12);
  assert.equal(monthsTo(2026, new Date(2026, 0, 5)), 11);
  assert.equal(monthsTo(2020, now), 0);
});
test("price and growth match a sum done month by month", () => {
  const w = work({ cost: 100_000, year: 2028, rise: 0.06, growth: 0.1 }, 50_000, 1_000, now);
  let pot = 50_000;
  for (let m = 0; m < 24; m++) pot = pot * 1.1 ** (1 / 12) + 1_000;
  assert.ok(Math.abs(w.reach - pot) < 0.01);
  assert.ok(Math.abs(w.price - 112_360) < 0.01);
});
test("no growth still adds up", () => assert.equal(work({ cost: 1, year: 2027, rise: 0, growth: 0 }, 100, 10, now).reach, 220));
test("each way covers the gap on its own", () => {
  for (const goal of a.goals) {
    const w = workGoal(a, goal, now);
    for (const x of ways(goal, w, now)) {
      const after = work({ ...goal, ...(x.kind === "later" && { year: x.year }), ...(x.kind === "smaller" && { cost: x.cost }) }, w.pot, x.kind === "more" ? x.monthly : w.monthly, now);
      assert.equal(after.short, 0, `${goal.name} ${x.kind}`);
    }
  }
});
test("emergency money is never told to wait", () => assert.ok(!ways(g("g1"), workGoal(a, g("g1"), now), now).some((x) => x.kind === "later")));
test("a goal already covered, or already due, gets no list", () => {
  assert.deepEqual(ways(g("g2"), workGoal(a, g("g2"), now), now), []);
  const due = { ...g("g3"), year: 2026 };
  assert.deepEqual(ways(due, workGoal(a, due, now), now), []);
});
test("the month's change splits exactly", () => { const c = changed(a); assert.equal(c.last + c.added + c.rest, c.value); assert.equal(c.added, 100_000); });
test("a decision changes the plan only when ticked, and only once", () => {
  const with1 = { ...a, decisions: [{ id: "d1", goalId: "g4", goal: "College", delta: 5_000, done: false }] };
  assert.equal(workGoal(with1, g("g4"), now).monthly, 15_000);
  const once = carryOut(with1, "d1");
  assert.equal(workGoal(once, g("g4"), now).monthly, 20_000);
  assert.equal(carryOut(once, "d1"), once);
});
test("less a month never goes below nothing, and new money gets its own line", () => {
  const less = carryOut({ ...a, decisions: [{ id: "d1", goalId: "g5", goal: "Retirement", delta: -30_000, done: false }] }, "d1");
  assert.deepEqual(behind(less, "g5").map((h) => h.monthly), [0, 13_000]);
  const fresh = carryOut({ ...EMPTY, goals: [g("g3")], decisions: [{ id: "d1", goalId: "g3", goal: "Home", delta: 4_000, done: false }] }, "d1");
  assert.equal(fresh.holdings[0].monthly, 4_000);
});
test("removing a goal keeps its money", () => { const b = dropGoal(a, "g5"); assert.equal(b.holdings.length, a.holdings.length); assert.equal(behind(b, null).length, 3); });
