import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";
import { checkStory, minutes, mix, stories, type Story } from "./news.ts";
import { newsDay, newsTime, parts } from "./news-text.ts";

const good: Story = {
  slug: "a-story", title: "A rule changed", summary: "What it means.", audience: "investors", published: "2027-01-01T12:00:00+05:30",
  cover: { type: "change", tone: "ink", alt: "A picture.", icon: "scale", was: "2", now: "1", what: "less" },
  points: ["One thing.", "Another thing."], body: ["Words.", "{figure:1}"], figures: [{ type: "table", title: "T", head: ["A", "B"], rows: [["1", "2"]] }],
  sources: [{ name: "SEBI", url: "https://www.sebi.gov.in/a", kind: "official" }, { name: "A paper", url: "https://example.com/b", kind: "press" }],
  search: { title: "A rule changed", description: "x".repeat(120) },
};

test("every story in the folder passes its checks", () => {
  assert.equal(stories().length, readdirSync(new URL("../../content/news", import.meta.url)).filter((f) => f.endsWith(".json")).length);
});
test("a good story has nothing wrong with it", () => assert.deepEqual(checkStory(good), []));
test("a story is held back for one source, advice, a dash, a lost figure or a wrong name", () => {
  const says = (s: Partial<Story>, re: RegExp, file?: string) => assert.match(checkStory({ ...good, ...s }, file).join(" "), re);
  says({ sources: [good.sources[0], good.sources[0]] }, /two sources/);
  says({ summary: "This is the best mutual fund." }, /reads like advice/);
  says({ summary: "One \u2014 two." }, /em-dash/);
  says({ body: ["Words."] }, /figure/);
  says({ body: ["{figure:1}", "{figure:2}"] }, /figure/);
  says({}, /file name/, "other.json");
  says({ published: "2027-01-01" }, /times/);
  says({ cover: { ...good.cover, icon: "unicorn" } as never }, /icon/);
  says({ cover: { ...good.cover, alt: "" } }, /alt text/);
  says({ figures: [{ type: "ranges", title: "T", unit: "%", max: 100, rows: [{ k: "A", from: 60, to: 40 }] }] }, /range/);
  says({ body: ["Another site reported it, Moneycontrol said.", "{figure:1}"] }, /names a news site/);
});
test("a story with a missing part is named, not thrown", () => assert.match(checkStory({ slug: "x" } as Story).join(), /missing: title/));
test("the mix counts the latest stories", () => {
  assert.deepEqual(mix([good, good, good, { audience: "industry" }]), { investors: 3, industry: 1, share: 75 });
  assert.equal(mix([]).share, 0);
});
test("times are said in Indian time", () => {
  assert.equal(newsDay("2027-01-01T00:30:00+05:30"), "1 January 2027");
  assert.match(newsTime("2027-01-01T23:05:00+05:30"), /^11:05\s?pm IST$/);
});
test("text can be bold or linked, and nothing else", () => {
  assert.deepEqual(parts("See **this** and [our page](calc-sip.html)."), [{ text: "See " }, { text: "this", bold: true }, { text: " and " }, { text: "our page", href: "calc-sip.html" }, { text: "." }]);
  assert.deepEqual(parts("[x](javascript:alert)"), [{ text: "[x](javascript:alert)" }]);
  assert.equal(minutes(good), 1);
});
