import assert from "node:assert/strict";
import { test } from "node:test";
import { compare, left, nameOf, QUESTIONS, resultText, type Answers } from "./both-know.ts";

const all = (v: "yes" | "no" | "unsure"): Answers => Object.fromEntries(QUESTIONS.map((q) => [q.id, v]));
test("every question lands in exactly one group, and not sure counts as not knowing", () => {
  const a = { ...all("yes"), bank: "unsure", bills: "no" } as Answers, b = { ...all("no"), bank: "yes", life: "yes" } as Answers;
  const r = compare(a, b);
  assert.deepEqual(r.onlyB.map((q) => q.id), ["bank"]);
  assert.deepEqual(r.neither.map((q) => q.id), ["bills"]);
  assert.deepEqual(r.both.map((q) => q.id), ["life"]);
  assert.equal(r.onlyA.length + r.onlyB.length + r.neither.length + r.both.length, QUESTIONS.length);
});
test("unanswered questions are found, and ids are unique", () => {
  assert.equal(left({ bank: "no" }).length, QUESTIONS.length - 1);
  assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, QUESTIONS.length);
});
test("the copied note names both people, skips empty groups and warns about PINs", () => {
  const t = resultText(all("yes"), all("unsure"), ["Meena", "Ravi"]);
  assert.match(t, /Meena can show Ravi/); assert.doesNotMatch(t, /Ravi can show|Find out together|You both know:/); assert.match(t, /Never share a PIN/);
  assert.equal(nameOf("  ", "First person"), "First person"); assert.equal(nameOf(" Asha  R ", "x"), "Asha R");
});
