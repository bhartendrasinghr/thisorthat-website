import assert from "node:assert/strict";
import { test } from "node:test";
import { AMOUNTS, ONE_PLACE_SOURCE, PLACES, placesFor, planText } from "./forgotten-money.ts";

const official = /^https:\/\/([\w-]+\.)*(rbi\.org\.in|irdai\.gov\.in|mfcentral\.com|amfiindia\.com|iepf\.gov\.in|epfindia\.gov\.in|pib\.gov\.in)\//;
test("every place opens an official site and names its source", () => {
  for (const p of PLACES) for (const [, url] of [p.go, ...p.sources]) assert.match(url, official, p.id);
  for (const [, url] of [AMOUNTS, ONE_PLACE_SOURCE]) assert.match(url, official);
  assert.ok(PLACES.every((p) => p.sources.length && p.look.length > 1));
});
test("the list follows what was found at home, and shows everything when nothing was", () => {
  assert.equal(placesFor([]).length, PLACES.length);
  assert.deepEqual(placesFor(["pf", "bank"]).map((p) => p.id), ["bank", "pf"]);
});
test("the copied plan holds only the chosen places and the warning", () => {
  const t = planText("gone", ["shares"]);
  assert.match(t, /1\. Shares and dividends/); assert.doesNotMatch(t, /UDGAM|2\. /); assert.match(t, /Don’t pay anyone/);
});
