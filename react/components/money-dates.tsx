"use client";

import { CalendarArrowDown, CalendarDays, Check, List } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { MonthView } from "@/components/money-dates-month";
import { at, away, DateItem, Notice, Out, OwnForm, type Said } from "@/components/money-dates-parts";
import { load, type Saved, useMoneyDates } from "@/components/money-dates-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fullDate, track } from "@/lib/format";
import { addMonths, daysTo, DEFAULT_WHO, googleLink, GROUPS, laterMonthly, type MoneyDate, type MoneyDates, type Own, sections, toCalendar, todayInIndia, upcoming } from "@/lib/money-dates";
import { cn } from "@/lib/utils";

const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const big = "text-3xl font-bold tracking-tight sm:text-[42px]";
const chip = (on: boolean) => cn("rounded-lg border transition-colors", on ? "border-foreground bg-foreground text-white" : "border-border bg-background hover:border-foreground");

function save(items: MoneyDate[], today: string) {
  const url = URL.createObjectURL(new Blob([toCalendar(items, today)], { type: "text/calendar;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "money-dates.ics" });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  track("money_dates_calendar", { count: items.length === 1 ? "one" : "many", to: "file" });
}
/** The address holds the date's name, so it is opened by script and never sits in a link our click counting could read. */
function openGoogle(d: MoneyDate) {
  window.open(googleLink(d), "_blank", "noopener,noreferrer");
  track("money_dates_calendar", { count: "one", to: "google" });
}

export function MoneyDatesBoard({ data }: { data: MoneyDates }) {
  // The built page can be days old, so it lists from the day it was checked until the browser says what today is.
  const { today, saved, before, canSave, set } = useMoneyDates();
  const [said, setSaid] = useState<Said | null>(null);
  const top = useRef<HTMLHeadingElement>(null);
  const from = today || data.checked;
  const { who, own, arn, sgb, done, view } = saved;
  const s = useMemo(() => sections(data, saved, from, done), [data, saved, from, done]);
  const deadlines = [...s.soon, ...s.later], ahead = [...deadlines, ...s.news].sort((a, b) => a.date.localeCompare(b.date));
  const next = deadlines[0];
  const months = useMemo(() => {
    const shown = [...s.passed, ...s.soon, ...s.later, ...s.news], last = shown.reduce((m, d) => (d.date > m ? d.date : m), from);
    return [...shown, ...laterMonthly(data, who, from, `${last.slice(0, 7)}-31`).filter((d) => !done.includes(d.id))].sort((a, b) => a.date.localeCompare(b.date));
  }, [s, data, who, from, done]);
  const repeats = data.monthly.some((m) => m.who.some((w) => who.includes(w)));
  const [spot, setSpot] = useState({ month: "", day: "" });
  const show = (date: string) => setSpot({ month: date.slice(0, 7), day: date });
  // Opens on the month of the next date, then stays where the reader leaves it.
  useEffect(() => { if (today) setSpot((p) => (p.month ? p : { month: (ahead[0]?.date ?? today).slice(0, 7), day: "" })); }, [today]); // eslint-disable-line react-hooks/exhaustive-deps
  const changes = data.changes.filter((c) => c.who.some((w) => who.includes(w)));
  const mine = ahead.filter((d) => d.kind === "own").length;
  const fresh = before && before < from ? ahead.filter((d) => (d.added ?? "") > before || (d.moved?.on ?? "") > before).length + changes.filter((c) => c.date > before).length : 0;
  const series = [...new Set(data.dates.filter((d) => d.series && d.date >= from).map((d) => d.series!))].sort();
  const flip = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

  const back = (p: Partial<Saved>, text: string) => { set(p); setSaid({ text }); top.current?.focus({ preventScroll: true }); };
  const item = {
    today, before,
    onDone: (d: MoneyDate) => {
      const was = done.includes(d.id);
      set({ done: flip(done, d.id) });
      setSaid({ text: was ? `Back on your list: ${d.title}` : `Done: ${d.title}`, focus: true, undo: () => back({ done }, was ? "Marked as done again." : "Back on your list.") });
    },
    onRemove: (d: MoneyDate) => {
      set({ own: own.filter((o) => o.id !== d.id), done: done.filter((x) => x !== d.id) });
      setSaid({ text: `Removed: ${d.title}`, focus: true, undo: () => back({ own, done }, `Put back: ${d.title}`) });
    },
    onEdit: (o: Own) => { set({ own: own.map((x) => (x.id === o.id ? o : x)) }); show(o.date); setSaid({ text: `Saved: ${o.title}, ${fullDate(at(o.date))}` }); },
    onCalendar: (d: MoneyDate, how: "google" | "file") => {
      if (how === "google") openGoogle(d); else save([d], from);
      setSaid({ text: how === "google" ? "Google Calendar opens in a new tab. Press Save there to add the date." : "Calendar file downloaded. Open it to add the date to your calendar." });
    },
  };
  const all = (items: MoneyDate[]) => { save(items, from); setSaid({ text: `Calendar file with ${many(items.length, "date")} downloaded. Open it to add them to your calendar.` }); };
  const list = (items: MoneyDate[], done = false) => <ul className="border-t border-foreground/20">{items.map((d) => <DateItem key={d.id} d={d} done={done} {...item} />)}</ul>;
  const arnGap = arn > "2000" && today ? daysTo(addMonths(arn, 3), today) : 0;

  return (
    <>
      <section className="shell pb-14" aria-labelledby="md-pick">
        <h2 id="md-pick" className="text-2xl font-bold">What applies to you?</h2>
        <p className="mt-1 text-muted-foreground">We&apos;ve picked three to start with. Tap to add or take away.</p>
        <div role="group" aria-labelledby="md-pick" className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {GROUPS.map((g) => {
            const on = who.includes(g.key);
            return (
              <button key={g.key} type="button" aria-pressed={on} onClick={() => set({ who: flip(who, g.key) })} className={cn(chip(on), "flex items-start gap-3 p-4 text-left")}>
                <span aria-hidden className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded border", on ? "border-white bg-white text-foreground" : "border-foreground/50")}>{on && <Check className="size-4" />}</span>
                <span><span className="block font-semibold">{g.label}</span><span className={cn("mt-0.5 block text-[15px] leading-snug", on ? "text-[#ded9cd]" : "text-muted-foreground")}>{g.covers}</span></span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-5">
          <p role="status" className="num font-semibold">{who.length ? `${many(ahead.length - mine, "date")} and ${many(changes.length, "rule change")} match your ${many(who.length, "choice")}.` : "Nothing picked."}{mine > 0 && ` You added ${many(mine, "date")} of your own.`}</p>
          <button type="button" aria-disabled={!who.length} onClick={() => who.length && set({ who: [], sgb: [] })} className={cn("min-h-11 font-semibold text-primary underline-offset-4 hover:underline", !who.length && "cursor-default text-muted-foreground no-underline hover:no-underline")}>Clear all<span className="sr-only"> choices</span></button>
          {!who.length && <button type="button" onClick={() => set({ who: DEFAULT_WHO })} className="min-h-11 font-semibold text-primary underline-offset-4 hover:underline">Use the first three again</button>}
        </div>
        <p className="mt-1 max-w-[70ch] text-[15px] text-muted-foreground">{canSave ? "Your choices are saved in this browser only. We never see them." : "This browser won’t let us save your choices, so you’ll have to pick again next time."}</p>

        {who.includes("sgb") && series.length > 0 && (
          <fieldset className="mt-8">
            <legend className="font-semibold">Which gold bonds do you hold? Leave these blank to see every series.</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {series.map((x) => <button key={x} type="button" aria-pressed={sgb.includes(x)} onClick={() => set({ sgb: flip(sgb, x) })} className={cn(chip(sgb.includes(x)), "num min-h-11 px-3 text-[15px]")}>{x}</button>)}
            </div>
            <p className="mt-2 text-[15px] text-muted-foreground">These are the series with a request window still to close before 31 March 2027. The name is on your bond certificate or demat statement.</p>
          </fieldset>
        )}
        {who.includes("mfd") && (
          <div className="mt-8 max-w-md">
            <label htmlFor="arn-end" className="font-semibold">When does your ARN expire?</label>
            <Input id="arn-end" type="date" value={arn} onChange={(e) => set({ arn: e.target.value })} aria-describedby="arn-note" className="mt-2 h-12 bg-white text-lg shadow-none md:text-lg" />
            <p id="arn-note" className="mt-2 text-[15px] text-muted-foreground">{arnGap < 0 ? "That was more than three months ago, so there is no renewal date left to show. Check that you picked the right year." : "We’ll add the day renewal opens, the day it expires and the last day to renew before you lose held commission. This stays in your browser too."}</p>
          </div>
        )}
      </section>

      {next && (
        <section className="shell pb-14" aria-labelledby="md-next">
          <div className="on-ink rounded-xl bg-foreground p-6 text-white sm:p-8">
            <p className="num text-lg text-[#ded9cd]">Your next deadline: {fullDate(at(next.date))}{today && `, ${away(daysTo(next.date, today)).toLowerCase()}`}</p>
            <h2 id="md-next" className="mt-2 max-w-[28ch] text-3xl leading-tight font-bold tracking-tight break-words sm:text-4xl">{next.title}</h2>
            {next.applies && <p className="mt-3 max-w-[62ch] text-[#ded9cd]"><strong className="text-white">For you if</strong> {next.applies}</p>}
          </div>
          {fresh > 0 && <p className="num mt-4 font-semibold">{fresh} new or changed since you were last here on {fullDate(at(before))}.</p>}
        </section>
      )}

      <section className="border-t border-border bg-muted">
        <div className="shell grid gap-12 py-16 lg:grid-cols-[8fr_4fr] lg:gap-16">
          <div className="space-y-14">
            <div>
              <h2 ref={top} tabIndex={-1} className={cn(big, "outline-none")}>{view === "list" ? "What you may need to act on" : "Your dates, month by month"}</h2>
              <div role="group" aria-label="Show your dates as" className="mt-5 flex gap-2">
                {([["month", "Calendar", CalendarDays], ["list", "List", List]] as const).map(([v, label, Icon]) => <button key={v} type="button" aria-pressed={view === v} onClick={() => set({ view: v })} className={cn(chip(view === v), "inline-flex min-h-11 items-center gap-2 px-4 font-semibold")}><Icon aria-hidden className="size-4" />{label}</button>)}
              </div>
              <p className="mt-2 flex flex-wrap gap-x-5 lg:hidden"><a href="#md-own" className="inline-flex min-h-11 items-center font-semibold text-primary hover:underline">Add your own date</a><a href="#md-calendar" className="inline-flex min-h-11 items-center font-semibold text-primary hover:underline">Add all to calendar</a></p>
              {daysTo(from, data.checked) > 45 && <p className="mt-4 max-w-[62ch] rounded-lg border border-foreground/30 bg-background p-4"><strong>We last checked this list on {fullDate(at(data.checked))}.</strong> New dates may be missing and some may have moved, so look at the official page first.</p>}
              {view === "month" && <MonthView items={months} who={who} today={today} from={from} repeats={repeats} month={spot.month || (ahead[0]?.date ?? from).slice(0, 7)} day={spot.day} onMove={(month, day) => setSpot({ month, day })} list={(items) => list(items)} />}
              {/* Kept in the page behind the calendar, so search engines and older readers still get every date in words. */}
              <div hidden={view !== "list"}>
              <Block title="In the next 30 days" count={s.soon.length} empty={who.length || own.length ? "Nothing due in the next 30 days." : "Pick something above, or add a date of your own, and it will show here."}>{list(s.soon)}</Block>
              {s.passed.length > 0 && <Block title="Passed, and not marked as done" count={s.passed.length}>{list(s.passed)}</Block>}
              {s.later.length > 0 && <Block title="Later" count={s.later.length}>{list(s.later)}</Block>}
              </div>
            </div>
            {s.news.length > 0 && (
              <div hidden={view !== "list"}>
                <h2 className={big}>Good to know</h2>
                <p className="mt-2 text-lg text-muted-foreground">Announcements and changes. You don&apos;t have to file or pay anything on these days.</p>
                <Block title="Coming up" count={s.news.length}>{list(s.news)}</Block>
              </div>
            )}
            {s.done.length > 0 && (
              <details>
                <summary className="min-h-11 cursor-pointer text-xl font-bold">Done ({s.done.length})</summary>
                <h3 className="sr-only">Dates you marked as done</h3>
                <div className="mt-4">{list(s.done, true)}</div>
              </details>
            )}
          </div>
          <div className="space-y-6 self-start">
            <div className="rounded-xl border border-border bg-background p-6">
              <h2 id="md-own" className="scroll-mt-24 text-2xl font-bold tracking-tight">Add your own date</h2>
              <p className="mt-2 text-muted-foreground">An FD that matures, an insurance premium, your child&apos;s school fees.</p>
              <OwnForm min={from} onSave={(o) => { set({ own: [...own, o] }); show(o.date); setSaid({ text: `Added: ${o.title}, ${fullDate(at(o.date))}` }); }} />
              <p className="mt-4 text-[15px] text-muted-foreground">{canSave ? "Your dates, choices and ticks are kept in this browser only. We never see them, and they don’t follow you to another phone or computer. Clearing your browser data removes them." : "This browser won’t let us save anything, so your dates will be gone when you close this page."}</p>
            </div>
            <div className="rounded-xl border border-border bg-background p-6">
              <h2 id="md-calendar" className="scroll-mt-24 text-2xl font-bold tracking-tight">Add them all to your calendar</h2>
              <p className="mt-2 text-muted-foreground">One file that works with Google, Apple and Outlook. For a single date, use “Add to calendar” under that date.</p>
              <Button disabled={!deadlines.length} onClick={() => all(deadlines)} className="mt-5 h-auto min-h-12 w-full text-base font-semibold whitespace-normal"><CalendarArrowDown aria-hidden />Download {many(deadlines.length, "deadline")}</Button>
              <Button variant="outline" disabled={!ahead.length} onClick={() => all(ahead)} className="mt-3 h-auto min-h-12 w-full text-base font-semibold whitespace-normal">Download all {many(ahead.length, "date")}, with news</Button>
              <p className="mt-4 text-[15px] text-muted-foreground">{mine > 0 && `The file includes ${many(mine, "date")} you added. `}The file is made on this device and we never see it.{repeats && " Dates that repeat every month go in once, for the next one."}</p>
              <details className="mt-4">
                <summary className="min-h-11 cursor-pointer font-semibold">How to add the file</summary>
                <dl className="space-y-3 text-[15px]">
                  <div><dt className="font-semibold">iPhone, iPad or Mac</dt><dd>Open the downloaded file and choose to add the events.</dd></div>
                  <div><dt className="font-semibold">Google Calendar</dt><dd>Use a computer. Open Google Calendar, go to Settings, then Import &amp; export, and pick the file. <Out href="https://support.google.com/calendar/answer/37118?hl=en&co=GENIE.Platform%3DDesktop">Google&apos;s steps</Out></dd></div>
                  <div><dt className="font-semibold">Outlook</dt><dd>Open the file on a computer, or add it from the calendar&apos;s upload option.</dd></div>
                </dl>
                <p className="mt-3 text-[15px] text-muted-foreground">The file is a copy from today. If a date moves later, your calendar won&apos;t change by itself. Deadlines come with a reminder three days before, though some calendars use your own reminder settings instead.</p>
              </details>
            </div>
          </div>
        </div>
      </section>

      {changes.length > 0 && (
        <section className="shell py-16">
          <h2 className={big}>Rules that changed</h2>
          <p className="mt-3 max-w-[58ch] text-lg text-muted-foreground">What changed this year, and what it means for you.</p>
          <ul className="mt-8 border-t border-border">
            {changes.map((c) => (
              <li key={c.id} className="grid gap-x-10 gap-y-2 border-b border-border py-6 lg:grid-cols-[180px_1fr_1fr]">
                <p className="num text-muted-foreground">{fullDate(at(c.date))}{before && c.date > before && <span className="block font-semibold text-primary">New</span>}</p>
                <div><h3 className="text-xl leading-snug font-bold">{c.title}</h3><p className="mt-1">{c.text}</p></div>
                <div><p>{c.means}</p><p className="num mt-2 text-[15px] text-muted-foreground">Source: <Out href={c.url}>{c.source}</Out>. Checked {fullDate(at(c.checked))}.</p></div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Notice said={said} onClose={() => { setSaid(null); top.current?.focus({ preventScroll: true }); }} />
    </>
  );
}

function Block({ title, count, empty, children }: { title: string; count: number; empty?: string; children: ReactNode }) {
  return (
    <div className="mt-8">
      <h3 className="num pb-3 text-xl font-bold">{title}{count > 0 && <span className="font-normal text-muted-foreground"> ({count})</span>}</h3>
      {count ? children : <p className="border-t border-foreground/20 pt-4 text-lg">{empty}</p>}
    </div>
  );
}

/** The next three dates, for the homepage. It uses the reader's own choices if they have made any. */
export function NextDates({ data }: { data: MoneyDates }) {
  const [state, setState] = useState<{ today: string; saved: Saved | null }>({ today: "", saved: null });
  useEffect(() => setState({ today: todayInIndia(), saved: load() }), []);
  const { today, saved } = state;
  const list = upcoming(data, saved ?? { who: DEFAULT_WHO, own: [], arn: "", sgb: [] }, today || data.checked).filter((d) => !saved?.done.includes(d.id)).slice(0, 3);
  if (!list.length) return <p className="border-t border-foreground/20 pt-5 text-lg">Nothing on your list yet. <a href="money-dates.html" className="font-semibold text-primary hover:underline">Pick what applies to you</a></p>;
  return (
    <ul className="grid gap-x-8 border-t border-foreground/20 lg:grid-cols-3">
      {list.map((d) => (
        <li key={d.id} className="border-b border-foreground/20 lg:border-b-0">
          <a href="money-dates.html" className="block py-5 hover:text-primary">
            <span className="num block text-[#4d4b45]">{fullDate(at(d.date))}{today && `, ${away(daysTo(d.date, today)).toLowerCase()}`}</span>
            <strong className="mt-1 block text-xl leading-snug break-words">{d.title}</strong>
          </a>
        </li>
      ))}
    </ul>
  );
}
