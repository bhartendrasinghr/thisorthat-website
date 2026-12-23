import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkerStats, cohortStats, type Cohorts, findIpos, growth, pct, readChecker, rupees, unadjusted } from "./ipo.ts";

const load = (f: string) => JSON.parse(readFileSync(new URL(`../../${f}`, import.meta.url), "utf8"));
const check = load("ipo-checker.json"), cohorts: Cohorts & { summary: Record<string, { n: number; up: number; doubled: number; halved: number; median_return_pct: number }> } = load("ipo-cohorts.json");

test("the four headline shares agree with the summary stored beside the data", () => {
  const all = readChecker(check), s = checkerStats(all), m = check.summary;
  assert.equal(s.below, Math.round((100 * m.below_issue) / m.n));
  assert.equal(s.ahead, Math.round((100 * m.beat_nifty) / m.n));
  assert.equal(s.up, Math.round((100 * m.listed_up) / (m.n - s.noDay)));
});
test("each year's counts agree with the stored summary", () => {
  for (const [y, rows] of [...Object.entries(cohorts.years), ["all", Object.values(cohorts.years).flat()] as const]) {
    const s = cohortStats(rows), m = cohorts.summary[y];
    assert.equal(s.n, m.n); assert.equal(s.up, m.up);
    assert.equal(s.bands[3].n, m.doubled); assert.equal(s.bands[0].n, m.halved);
    assert.ok(Math.abs(s.median - m.median_return_pct) <= 0.051, `${y} ${s.median} ${m.median_return_pct}`);
    assert.equal(s.bands.reduce((t, b) => t + b.n, 0), s.n);
  }
});
test("a bonus issue looks like a crash until it is restated", () => {
  const nykaa = Object.values(cohorts.years).flat().find((r) => r.s === "NYKAA")!;
  assert.ok(unadjusted(nykaa) < nykaa.r);
});
test("search puts a matching symbol first and copes with nothing", () => {
  const all = readChecker(check);
  assert.equal(findIpos(all, "lici")[0].symbol, "LICI");
  assert.deepEqual(findIpos(all, "  "), []);
});
test("numbers read plainly", () => {
  assert.equal(pct(-0.123), "\u221212%"); assert.equal(pct(0), "0%"); assert.equal(growth(12.4), "13 times");
  assert.equal(rupees(1234567), "\u20b912.35 lakh"); assert.equal(rupees(9500), "\u20b99,500");
});
