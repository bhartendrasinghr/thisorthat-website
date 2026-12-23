import assert from "node:assert/strict";
import test from "node:test";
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
