import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { addMonths, arnDates, daysTo, GROUPS, type MoneyDates, nextMonthly, sections, toCalendar, todayInIndia, upcoming, type Who } from "./money-dates.ts";

const data: MoneyDates = JSON.parse(readFileSync(new URL("../../content/money-dates.json", import.meta.url), "utf8"));

const pick = (who: Who[], more = {}) => ({ who, own: [], arn: "", sgb: [], ...more });
const ids = (l: { id: string }[]) => l.map((d) => d.id);

test("every date is real, sourced and belongs to a group people can pick", () => {
  const keys = new Set(GROUPS.map((g) => g.key));
  const every = ids([...data.dates, ...data.monthly, ...data.changes]);
  assert.equal(new Set(every).size, every.length);
  for (const d of [...data.dates, ...data.changes]) assert.equal(new Date(`${d.date}T00:00:00Z`).toISOString().slice(0, 10), d.date);
  for (const d of [...data.dates, ...data.monthly, ...data.changes]) {
    assert.ok(d.url?.startsWith("https://") && d.source, d.id);
    assert.ok(d.who.length && d.who.every((w) => keys.has(w)), d.id);
    assert.doesNotMatch(`${d.title} ${d.text}`, /\u2014/, d.id);
    assert.match(d.checked ?? "", /^\d{4}-\d{2}-\d{2}$/, d.id);
  }
  // A date nobody has confirmed must say so in words.
  for (const d of [...data.dates, ...data.monthly]) assert.ok(d.status === "confirmed" || d.note, d.id);
});
test("today follows India, not the reader's clock", () => {
  assert.equal(todayInIndia(Date.parse("2026-12-31T19:00:00Z")), "2027-01-01");
  assert.equal(daysTo("2027-01-01", "2026-12-25"), 7);
});
test("months move without skipping short ones", () => {
  assert.equal(addMonths("2027-08-31", -6), "2027-02-28");
  assert.equal(addMonths("2026-12-05", 1), "2027-01-05");
});
test("a monthly date shows today, then rolls over", () => {
  const ppf = data.monthly.find((m) => m.id === "ppf-5th")!;
  assert.equal(nextMonthly(ppf, "2027-01-05").date, "2027-01-05");
  assert.equal(nextMonthly(ppf, "2027-01-06").date, "2027-02-05");
});
test("ARN dates follow AMFI's window", () => {
  assert.deepEqual(arnDates("2027-06-30").map((d) => d.date), ["2026-12-30", "2027-06-30", "2027-09-30"]);
});
test("a reader sees only their own dates, in order, never past ones", () => {
  const list = upcoming(data, pick(["ppf"], { own: [{ id: "own-1", title: "FD matures", date: "2027-01-20" }], arn: "2027-06-30" }), "2027-01-06");
  assert.ok(list.every((d) => d.date >= "2027-01-06" && !d.id.startsWith("arn")));
  assert.equal(list[0].id, "own-1");
  assert.deepEqual(list.map((d) => d.date), list.map((d) => d.date).sort());
});
test("action, news, passed and done stay apart", () => {
  const own = [{ id: "own-old", title: "Premium", date: "2026-10-01" }];
  const s = sections(data, pick(["tax", "news"], { own }), "2027-01-02", ["revise-2026"]);
  assert.ok([...s.soon, ...s.later].every((d) => ["do", "choice", "own"].includes(d.kind)));
  assert.ok(s.news.length && s.news.every((d) => ["know", "watch"].includes(d.kind)));
  assert.ok(ids(s.passed).includes("belated-2026") && ids(s.passed).includes("own-old"));
  assert.deepEqual(ids(s.done), ["revise-2026"]);
  assert.ok(!ids(sections(data, pick(["tax"]), "2027-01-15", []).passed).includes("belated-2026"));
});
test("a deadline moves from later to soon at 30 days", () => {
  const on = (day: string) => sections(data, pick(["advance"]), day, []);
  assert.deepEqual([ids(on("2027-02-12").later), ids(on("2027-02-13").soon)], [["advance-tax-2027-03"], ["advance-tax-2027-03"]]);
});
test("gold bond holders can narrow to the series they hold", () => {
  assert.deepEqual(ids(upcoming(data, pick(["sgb"], { sgb: ["2020-21 Series IX"] }), "2026-12-25")), ["sgb-2020-21-series-ix"]);
  assert.equal(upcoming(data, pick(["sgb"]), "2026-12-25").length, 18);
});
test("the calendar file is well formed", () => {
  const ics = toCalendar(upcoming(data, pick(["tax"]), "2026-12-29"), "2026-12-29");
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n") && ics.endsWith("END:VCALENDAR\r\n"));
  assert.match(ics, /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101/);
  // Two days away: a reminder three days before would never ring.
  assert.match(ics, /UID:belated-2026@[\s\S]*?TRIGGER:PT9H/);
  assert.match(ics, /UID:itr-2027@[\s\S]*?TRIGGER:-P3D/);
  assert.match(ics.replace(/\r\n /g, ""), /SUMMARY:Union Budget[^\r]*expected\\, not confirmed/);
  for (const l of ics.split("\r\n")) assert.ok(new TextEncoder().encode(l).length <= 75, l);
});
