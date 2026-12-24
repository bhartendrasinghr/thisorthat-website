import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { bio, clock, initials, matches, tidy, tidyMeta } from "./library-text.ts";

test("times read as minutes, or hours once past one", () => { assert.equal(clock(65), "1:05"); assert.equal(clock(3725), "1:02:05"); assert.equal(clock(0), "0:00"); });
test("a summary keeps whole sentences only", () => {
  assert.equal(tidy("- One thing. Two thi"), "One thing.");
  assert.equal(tidy("Is it safe? 😬 Yes. We cover:"), "Is it safe? Yes.");
  assert.equal(tidy("They unpack flows, and the one number Indian inve..."), "They unpack flows, and the one number Indian…");
  assert.equal(tidy("Done and dusted."), "Done and dusted.");
});
test("a short cut description says it was cut", () => { assert.equal(tidyMeta("Short. But the longer one stops with the"), "Short. But the longer one stops with the…"); });
test("titles before a name do not become initials", () => { assert.equal(initials("CA Anuj Jain"), "AJ"); assert.equal(initials("Mrin"), "M"); });
test("search needs every word, in any order", () => { assert.ok(matches("gold sip", "Your SIP", "Gold")); assert.ok(!matches("gold tax", "Gold")); });
test("a biography drops the lines meant for its author", () => {
  assert.equal(bio("<p>Tell us about this guest…</p>\n<h2>In their own words</h2>\n<blockquote>Q</blockquote>\n<h2>What they care about</h2>\n<p>Real.</p>"), "<h2>What they care about</h2><p>Real.</p>");
  assert.equal(bio("<p>Bio to be written.</p>"), "");
  assert.equal(bio("<p>Who.</p>\n<h2>What they care about</h2>\n<p>Write a few paragraphs about this guest's core ideas.</p>"), "<p>Who.</p>");
});

test("search titles and descriptions are different for every article and short enough to show whole", () => {
  const list = Object.entries(JSON.parse(readFileSync(new URL("../../content/article-search.json", import.meta.url), "utf8")) as Record<string, { title: string; description: string }>);
  for (const [slug, { title, description }] of list) {
    assert.ok(title.length <= 60, `${slug}: title is ${title.length} characters`);
    assert.ok(description.length >= 90 && description.length <= 160, `${slug}: description is ${description.length} characters`);
  }
  assert.equal(new Set(list.map(([, x]) => x.title)).size, list.length);
  assert.equal(new Set(list.map(([, x]) => x.description)).size, list.length);
});
