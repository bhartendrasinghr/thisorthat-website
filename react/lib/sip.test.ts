import assert from "node:assert/strict";
import { test } from "node:test";
import { parseAmount, sipCorpus, totalPaidIn } from "./sip.ts";

test("money paid in, flat and with a yearly raise", () => {
  assert.equal(totalPaidIn(10_000, 30, 0), 3_600_000);
  assert.equal(Math.round(totalPaidIn(10_000, 2, 0.1)), 252_000);
});

test("almost no growth means you end with about what you put in", () => {
  assert.ok(Math.abs(sipCorpus(10_000, 10, 0.0001, 0) - 1_200_000) < 1_000);
});

test("10,000 a month for 30 years at 12% is 3.05 Cr, as shown on the page", () => {
  assert.equal((sipCorpus(10_000, 30, 0.12, 0) / 1e7).toFixed(2), "3.05");
});

test("reads amounts the way people type them", () => {
  assert.equal(parseAmount("1.5 lakh"), 150_000);
  assert.equal(parseAmount("25,000"), 25_000);
});

test("amounts typed in Hindi", () => { assert.equal(parseAmount("80 लाख"), 8_000_000); assert.equal(parseAmount("1.5 करोड़"), 15_000_000); assert.equal(parseAmount("40 हज़ार"), 40_000); });
