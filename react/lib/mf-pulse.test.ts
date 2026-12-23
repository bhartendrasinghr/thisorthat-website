import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { daysIn, joinMonths, next, sipSeries, streak } from "./mf-pulse.ts";

const load = (f: string) => JSON.parse(readFileSync(new URL(`../../${f}`, import.meta.url), "utf8"));
const data = load("mf-pulse-data.json"), history = load("mf-pulse-history.json");
const k = (m: string, equity: number) => ({ m, equity, debt: 0, hybrid: 0, passive: 0, total: 0 });

test("the joined months end on the latest report, with none missing or repeated", () => {
  const rows = joinMonths(history.months, data.months);
  assert.equal(rows.at(-1)!.m, data.asof.slice(0, 7));
  assert.ok(Math.abs(rows.at(-1)!.equity - data.equity.flow) < 0.01);
  rows.slice(1).forEach((r, i) => assert.equal(r.m, next(rows[i].m)));
  assert.ok(rows.length >= history.months.length);
});
test("a gap drops the months before it", () => {
  assert.deepEqual(joinMonths([k("2026-01", 1), k("2026-02", 1)], [{ m_iso: "2026-04-30", ...k("", 5) }]).map((r) => r.m), ["2026-04"]);
});
test("the run stops at the last month of money leaving", () => {
  assert.equal(streak([k("2026-01", 1), k("2026-02", -1), k("2026-03", 2), k("2026-04", 3)]), 2);
  assert.equal(streak([k("2026-01", -1)]), 0);
});
test("SIP months come out in order, and months have the right number of days", () => {
  const s = sipSeries(history.sip);
  assert.deepEqual(s.map((r) => r.m), s.map((r) => r.m).toSorted());
  assert.equal(daysIn("2026-02"), 28); assert.equal(daysIn("2026-11"), 30);
});
