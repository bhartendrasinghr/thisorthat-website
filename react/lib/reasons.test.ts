import assert from "node:assert/strict";
import test from "node:test";
import { add, check, clean, edit, EMPTY } from "./reasons.ts";

const one = add([], { ...EMPTY, name: " A fund ", why: "College fees" }, "2026-12-29", "a");

test("a broken saved copy gives an empty list", () => {
  for (const v of [null, 3, "x", {}, [null, 4, { why: "no name" }, { name: "  " }]]) assert.deepEqual(clean(v), []);
  assert.deepEqual(clean([{ name: "A", checks: [{ date: "soon", answer: "yes" }, { date: "2026-01-01", answer: "sell" }, null] }])[0].checks, []);
});
test("a saved list comes back as it was", () => assert.deepEqual(clean(JSON.parse(JSON.stringify(one))), one));
test("changing a line keeps the day it was first written", () => {
  const r = edit(one, "a", { ...EMPTY, name: "A fund", why: "New reason" }, "2027-03-01")[0];
  assert.equal(r.written, "2026-12-29"); assert.equal(r.changed, "2027-03-01"); assert.equal(r.why, "New reason");
  assert.equal(edit(one, "a", { ...EMPTY, name: "A fund ", why: "College fees" }, "2027-03-01")[0].changed, "");
});
test("one answer a day, and earlier days stay", () => {
  const l = check(check(check(one, "a", "yes", "2027-01-01"), "a", "no", "2027-06-01"), "a", "unsure", "2027-06-01");
  assert.deepEqual(l[0].checks, [{ date: "2027-01-01", answer: "yes" }, { date: "2027-06-01", answer: "unsure" }]);
});
