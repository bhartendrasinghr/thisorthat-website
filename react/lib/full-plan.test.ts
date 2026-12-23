import assert from "node:assert/strict";
import { test } from "node:test";
import { packPlan, readPlan, settle, sipFor, START, unpackPlan, workOut } from "./full-plan.ts";

test("a SIP worked out for a goal reaches that goal", () => {
  const sip = sipFor(1_000_000, 10, 100_000, 0.1, 0.06);
  const r = 1.1 ** (1 / 12) - 1;
  let pot = 100_000;
  for (let m = 0; m < 120; m++) pot = pot * (1 + r) + sip;
  assert.ok(Math.abs(pot - 1_000_000 * 1.06 ** 10) < 1);
});
test("zero growth divides evenly instead of failing", () => assert.equal(sipFor(1200, 1, 0, 0, 0), 100));
test("retirement follows the ages and the spending", () => {
  const p = settle({ ...START, age: 40, retireAge: 55, expHousehold: 100_000, expYearly: 0, expInsurance: 0 });
  assert.equal(p.goals[0].years, 15);
  assert.equal(p.goals[0].target, 100_000 * 12 * 25);
});
test("a shared link opens as the same plan, Hindi names included", () => {
  const p = settle({ ...START, goals: [...START.goals, { ...START.goals[1], id: "g3", name: "बेटी की पढ़ाई" }] });
  assert.deepEqual(unpackPlan(packPlan(p)), p);
});
test("a broken link or an old save never breaks the page", () => {
  assert.equal(unpackPlan("%%%"), null);
  const p = readPlan({ expenses: 50_000, goals: [{ name: "Car", target: 500_000, years: 3, corpus: 20_000 }, null] });
  assert.equal(p?.expHousehold, 50_000);
  assert.equal(p?.expEmi, 0);
  assert.equal(p?.goals.length, 1);
  assert.equal(p?.goals[0].allocated, 20_000);
});
test("the verdict follows need against what is left", () => {
  assert.equal(workOut({ ...START, goals: [] }).state, "empty");
  assert.equal(workOut(settle({ ...START, income: 50_000 })).state, "nothing");
  assert.equal(workOut(settle({ ...START, income: 1_000_000 })).state, "fits");
});
test("waiting longer is never suggested for an emergency fund", () => {
  const w = workOut(settle(START));
  assert.ok(w.moves.length > 0);
  assert.ok(!w.moves.some((m) => m.kind === "later" && m.goal.type === "emergency"));
});
