import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import test from "node:test";
import { toCalendar } from "./money-dates.ts";
import { cleanTicks, firstSaturday, JOBS, monthOf, tick, yearAhead } from "./money-jobs.ts";

test("twelve jobs, one for each month, each with three steps and somewhere to go", () => {
  assert.equal(new Set(JOBS.map((j) => j.month)).size, 12);
  JOBS.forEach((j, i) => { assert.equal(new Date(Date.UTC(2027, i, 1)).toLocaleString("en", { month: "long", timeZone: "UTC" }), j.month); assert.equal(j.steps.length, 3); assert.ok(j.links.length); });
});
test("first Saturdays", () => {
  assert.equal(firstSaturday("2027-01-20"), "2027-01-02"); assert.equal(firstSaturday("2027-05-01"), "2027-05-01"); assert.equal(firstSaturday("2026-02-28"), "2026-02-07");
});
test("the calendar holds the next twelve, and starts next month once this month's has passed", () => {
  const a = yearAhead("2026-12-30"), b = yearAhead("2027-01-02");
  assert.equal(a.length, 12); assert.equal(a[0].date, "2027-01-02"); assert.equal(a[11].date, "2027-12-04"); assert.equal(b[0].date, "2027-01-02");
  assert.match(a[1].title, /provident fund/); assert.equal(monthOf(a[1].date), 1);
  assert.equal(toCalendar(a, "2026-12-30").match(/BEGIN:VEVENT/g)?.length, 12);
});
test("ticks belong to a year, and a broken copy is dropped", () => {
  const t = tick(tick({}, "2027", 0), "2027", 3);
  assert.deepEqual(t, { "2027": [0, 3] }); assert.deepEqual(tick(t, "2027", 0), { "2027": [3] }); assert.deepEqual(tick(t, "2028", 0)["2027"], [0, 3]);
  for (const v of [null, 3, [], "x", { "2027": "all" }, { soon: [1] }]) assert.deepEqual(cleanTicks(v), {});
  assert.deepEqual(cleanTicks({ "2027": [1, 1, 12, -1, "2", 4] }), { "2027": [1, 4] });
});
