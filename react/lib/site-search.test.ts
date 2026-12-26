import assert from "node:assert/strict";
import test from "node:test";
import { wordsFor } from "./search-words.ts";
import { type Entry, PAGES, score, searchSite } from "./site-search.ts";

const talk: Entry = { group: "Conversations", title: "Is gold worth holding?", note: "A Guest", href: "ep.html" };
const fund = { code: "1", name: "Gold Savings Fund", house: "X", category: "FoF", plans: "", haystack: "" };

test("every word must appear", () => {
  assert.equal(score("home gold", "home loan"), 0);
  assert.ok(score("home loan", "home loan emi") > score("ome oan", "home loan emi"));
});
test("results come in groups, funds last", () => {
  const r = searchSite("gold", [talk, ...PAGES], [fund]);
  assert.deepEqual(r.map((g) => g.group), ["Conversations", "Tools", "Learn", "Funds"]);
  assert.equal(r.at(-1)!.items[0].href, "funds.html?fund=1");
});
test("symbols in a query do not break it", () => { assert.deepEqual(searchSite("(sip+", PAGES, []), []); });
test("every suggested search finds something", () => {
  for (const q of ["SIP", "Retirement", "Gold", "Home loan", "Global investing"]) assert.ok(searchSite(q, PAGES, []).length > 0, q);
});
test("an article is found by what it covers, below one that names it", () => {
  const covers = wordsFor("Then check the nominee.");
  const a: Entry = { group: "Articles", title: "The page you missed", href: "a.html", covers }, b: Entry = { group: "Articles", title: "Nominee or heir?", href: "b.html" };
  const r = searchSite("nominees", [a, b], [])[0].items;
  assert.deepEqual(r.map((x) => [x.href, x.why]), [["b.html", undefined], ["a.html", "nominees"]]);
});
test("a passing mention is not enough", () => {
  assert.deepEqual(wordsFor("He once had a career in sales."), []);
  assert.deepEqual(wordsFor("Your EPF. The EPF portal. The provident fund office.").map((w) => w.about), ["provident fund"]);
});
