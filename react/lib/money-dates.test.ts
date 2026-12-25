import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { addMonths, arnDates, daysTo, GROUPS, type MoneyDates, nextMonthly, toCalendar, todayInIndia, upcoming } from "./money-dates.ts";

const data: MoneyDates = JSON.parse(readFileSync(new URL("../../content/money-dates.json", import.meta.url), "utf8"));

test("every date is real, sourced and belongs to a group people can pick", () => {
  const keys = new Set(GROUPS.map((g) => g.key));
  const ids = [...data.dates, ...data.monthly, ...data.changes].map((d) => d.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const d of [...data.dates, ...data.changes]) assert.equal(new Date(`${d.date}T00:00:00Z`).toISOString().slice(0, 10), d.date);
  for (const d of [...data.dates, ...data.monthly, ...data.changes]) {
    assert.ok(d.url?.startsWith("https://") && d.source, d.id);
    assert.ok(d.who.length && d.who.every((w) => keys.has(w)), d.id);
    assert.doesNotMatch(`${d.title} ${d.text}`, /\u2014/, d.id);
  }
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
  const list = upcoming(data, ["ppf"], "2027-01-06", [{ id: "own-1", title: "FD matures", date: "2027-01-20" }], "2027-06-30");
  assert.ok(list.every((d) => d.date >= "2027-01-06" && !d.id.startsWith("arn")));
  assert.equal(list[0].id, "own-1");
  assert.deepEqual(list.map((d) => d.date), list.map((d) => d.date).sort());
});
test("the calendar file is well formed", () => {
  const ics = toCalendar(upcoming(data, ["tax"], "2026-12-25"));
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n") && ics.endsWith("END:VCALENDAR\r\n"));
  assert.match(ics, /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101/);
  for (const l of ics.split("\r\n")) assert.ok(new TextEncoder().encode(l).length <= 75, l);
});
