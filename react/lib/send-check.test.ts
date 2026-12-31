import assert from "node:assert/strict";
import { test } from "node:test";
import { FAMILY, LOSSES, SENT, SITUATIONS } from "./send-check.ts";

const official = /^https:\/\/([\w-]+\.)*(sebi\.gov\.in|pib\.gov\.in)\//;
test("every situation has its steps and an official source", () => {
  assert.equal(new Set(SITUATIONS.map((s) => s.id)).size, SITUATIONS.length);
  for (const s of SITUATIONS) {
    assert.equal(s.steps.length, 3, s.id);
    assert.ok(s.sources.length, s.id);
    for (const [, url] of [...s.sources, ...(s.check ? [s.check] : [])]) assert.match(url, official);
  }
  assert.match(LOSSES[1], official);
});
test("the helpline comes first, and is in the family message", () => {
  assert.match(SENT[0], /1930/);
  assert.match(FAMILY, /1930/);
});
