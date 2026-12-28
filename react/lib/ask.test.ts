import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { QUESTIONS } from "./ask-questions.ts";

// The search itself is one file at the site root, shared with the plain-HTML page.
createRequire(import.meta.url)("../../ask-search.js");
const { AskSearch } = globalThis as any;
const moments = JSON.parse(readFileSync(new URL("../../ask-data.json", import.meta.url), "utf8"));
const index = AskSearch.build(moments);

test("every question slip has an answer", () => {
  for (const q of QUESTIONS) assert.equal(AskSearch.search(index, q).kind, "match", q);
});

test("says so when no guest has covered it", () => {
  for (const q of ["best pizza in Mumbai", "Should I buy Tata Motors shares?", "what is the weather tomorrow"])
    assert.equal(AskSearch.search(index, q).kind, "none", q);
});

test("every moment has words, a time and a page", () => {
  for (const m of moments) assert.ok(m.q && m.g && Number.isInteger(m.t) && /^ep-.*\.html$/.test(m.s), m.q);
});

test("no two moments share a link", () => {
  assert.equal(new Set(moments.map((m: any) => `${m.v}-${m.t}-${m.q}`)).size, moments.length);
});

test("a question in Hindi script finds the same kind of answer", () => {
  for (const q of ["म्यूचुअल फंड", "रिटायरमेंट", "सोना", "क्या मुझे घर खरीदना चाहिए या किराए पर रहना चाहिए?", "गिरावट में SIP बंद करूँ?", "नॉमिनी या वारिस, पैसा किसे मिलता है?", "टर्म इंश्योरेंस कितना लेना चाहिए?", "टैक्स कैसे बचाएँ?"])
    assert.ok(AskSearch.search(index, q).hits.length > 0, q);
});
test("Hindi words with and without the dot below mean the same", () => {
  assert.deepEqual(AskSearch.terms("फ़ायदा कर्ज़ महँगाई"), AskSearch.terms("फायदा कर्ज महंगाई"));
});
test("a Hindi question nobody covered says so", () => {
  for (const q of ["मुंबई में सबसे अच्छा पिज़्ज़ा कहाँ मिलता है?", "कल मौसम कैसा रहेगा?"]) assert.equal(AskSearch.search(index, q).kind, "none", q);
});
