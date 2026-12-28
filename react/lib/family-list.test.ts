import assert from "node:assert/strict";
import test from "node:test";
import { sectionsIn, warning } from "./family-list-text.ts";
import { clean, filled, SECTIONS, tooMuch, total } from "./family-list.ts";

const bank = SECTIONS.find((s) => s.key === "bank")!, phone = SECTIONS[0].fields[2], what = bank.fields[0];

test("a broken saved copy gives an empty list", () => {
  for (const v of [null, 3, "x", { bank: "no" }, { bank: [null, 4] }]) assert.equal(total(clean(v)), 0);
});
test("empty lines are not counted", () => {
  const l = clean({ bank: [{ id: "a", what: "SBI, Jaipur" }, { id: "b", what: "  " }], other: [{ what: "x" }] });
  assert.equal(filled(bank, l).length, 1);
  assert.equal(total(l), 1);
});
test("full numbers and PINs are questioned, last four digits and phone numbers are not", () => {
  assert.match(tooMuch(what, "SBI 3021 4456 7788"), /last 4/);
  assert.match(tooMuch(what, "ATM PIN is 4432"), /PIN/);
  assert.match(tooMuch(phone, "password: asha12"), /password/);
  assert.equal(tooMuch(phone, "98765 43210"), "");
  assert.equal(tooMuch(what, "HDFC Bank, Sector 15"), "");
  assert.equal(tooMuch(what, "4432"), "");
  assert.equal(tooMuch(what, "Flat 4, Jaipur, PIN code 302001"), "");
  assert.equal(tooMuch(what, "Opinion Bank 2011"), "");
});
test("every section starts by naming the thing", () => { for (const s of SECTIONS) assert.equal(s.fields[0].key, "what"); });

test("the Hindi list has the same boxes, each with its own label", () => {
  const hi = sectionsIn("hi");
  assert.deepEqual(hi.map((s) => s.fields.map((f) => f.key)), SECTIONS.map((s) => s.fields.map((f) => f.key)));
  for (const s of hi) for (const f of s.fields) assert.match(f.label, /[\u0900-\u097f]/, `${s.key}.${f.key}`);
});
test("PINs and full numbers written in Hindi are questioned too", () => {
  assert.match(warning(what, "एटीएम पिन ४४३२", "hi"), /PIN/);
  assert.match(warning(what, "एटीएम पिन 4432 है", "hi"), /PIN/);
  assert.match(warning(what, "३०२१ ४४५६ ७७८८", "hi"), /4 अंक/);
  assert.equal(warning(what, "जयपुर, पिन कोड 302001", "hi"), "");
});
