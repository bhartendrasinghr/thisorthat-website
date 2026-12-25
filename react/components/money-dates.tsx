"use client";

import { CalendarPlus, Check, X } from "lucide-react";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fullDate, track } from "@/lib/format";
import { daysTo, DEFAULT_WHO, GROUPS, type Kind, type MoneyDate, type MoneyDates, type Own, toCalendar, todayInIndia, upcoming, type Who } from "@/lib/money-dates";
import { cn } from "@/lib/utils";

const KEY = "tot-money-dates";
type Saved = { who: Who[]; own: Own[]; arn: string; done: string[]; seen: string };
const EMPTY: Saved = { who: DEFAULT_WHO, own: [], arn: "", done: [], seen: "" };
const KIND: Record<Kind, string> = { do: "To do", know: "Good to know", watch: "News to expect", own: "Added by you" };
const at = (date: string) => Date.parse(`${date}T00:00:00Z`);
const month = (date: string) => new Date(at(date)).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
const weekday = (date: string) => new Date(at(date)).toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" });
const away = (n: number) => (n === 0 ? "Today" : n === 1 ? "Tomorrow" : `In ${n} days`);
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(at(v));

/** Reads what this browser saved. Anything odd is dropped, so an old or broken copy never breaks the page. */
function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Saved>;
    const keys = GROUPS.map((g) => g.key);
    return {
      who: Array.isArray(s.who) ? s.who.filter((w) => keys.includes(w)) : DEFAULT_WHO,
      own: Array.isArray(s.own) ? s.own.filter((o) => o && typeof o.title === "string" && isDate(o.date)) : [],
      arn: typeof s.arn === "string" && isDate(s.arn) ? s.arn : "",
      done: Array.isArray(s.done) ? s.done.filter((d) => typeof d === "string") : [],
      seen: typeof s.seen === "string" ? s.seen : "",
    };
  } catch { return EMPTY; }
}

function download(items: MoneyDate[]) {
  const url = URL.createObjectURL(new Blob([toCalendar(items)], { type: "text/calendar;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "money-dates.ics" });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  track("money_dates_calendar", { count: items.length === 1 ? "one" : "all" });
}

export function MoneyDatesBoard({ data }: { data: MoneyDates }) {
  // The built page can be days old, so it lists from the day it was checked until the browser says what today is.
  const [today, setToday] = useState("");
  const [saved, setSaved] = useState<Saved>(EMPTY);
  const [before, setBefore] = useState("");
  const [canSave, setCanSave] = useState(true);
  useEffect(() => {
    const s = load(), now = todayInIndia();
    setSaved(s);
    setBefore(s.seen);
    setToday(now);
  }, []);
  useEffect(() => {
    if (!today) return;
    try { localStorage.setItem(KEY, JSON.stringify({ ...saved, seen: today })); } catch { setCanSave(false); }
  }, [saved, today]);

  const from = today || data.checked;
  const { who, own, arn, done } = saved;
  const list = useMemo(() => upcoming(data, who, from, own, arn), [data, who, from, own, arn]);
  const open = list.filter((d) => !done.includes(d.id));
  const next = open[0];
  const changes = data.changes.filter((c) => c.who.some((w) => who.includes(w)));
  const fresh = before && before < from ? [...open.filter((d) => (d.added ?? "") > before), ...changes.filter((c) => c.date > before)].length : 0;
  const months = [...new Set(list.map((d) => month(d.date)))];
  const set = (p: Partial<Saved>) => setSaved((s) => ({ ...s, ...p }));

  return (
    <>
      <section className="shell pb-14">
        <fieldset>
          <legend className="text-xl font-bold">What applies to you?</legend>
          <div className="mt-4 flex flex-wrap gap-2">
            {GROUPS.map((g) => {
              const on = who.includes(g.key);
              return (
                <button key={g.key} type="button" aria-pressed={on} onClick={() => set({ who: on ? who.filter((w) => w !== g.key) : [...who, g.key] })}
                  className={cn("inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 font-semibold transition-colors", on ? "border-foreground bg-foreground text-white" : "border-border bg-background hover:border-foreground")}>
                  {on && <Check aria-hidden className="size-4" />}{g.label}
                </button>
              );
            })}
          </div>
        </fieldset>
        <p className="mt-3 text-[15px] text-muted-foreground">{canSave ? "Your choices stay in this browser. We never see them." : "This browser won't let us save your choices, so you'll have to pick again next time."}</p>
        {who.includes("mfd") && (
          <div className="mt-6 max-w-md">
            <label htmlFor="arn-end" className="font-semibold">When does your ARN expire?</label>
            <Input id="arn-end" type="date" value={arn} onChange={(e) => set({ arn: e.target.value })} aria-describedby="arn-note" className="mt-2 h-12 bg-white text-lg shadow-none md:text-lg" />
            <p id="arn-note" className="mt-2 text-[15px] text-muted-foreground">We&apos;ll add the day renewal opens, the day it expires and the last day to renew before you lose held commission.</p>
          </div>
        )}
      </section>

      {next && (
        <section className="shell pb-14">
          <div className="on-ink grid gap-6 rounded-xl bg-foreground p-6 text-white sm:p-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="num text-lg text-[#ded9cd]">{today ? `${away(daysTo(next.date, today))}, ` : ""}{fullDate(at(next.date))}{next.approx && `. ${next.approx}`}</p>
              <h2 className="mt-2 max-w-[26ch] text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{next.title}</h2>
              {next.text && <p className="mt-3 max-w-[62ch] text-[#ded9cd]">{next.text}</p>}
            </div>
            <Button onClick={() => download(open)} className="h-12 bg-white px-5 text-base font-semibold text-foreground hover:bg-white/90"><CalendarPlus aria-hidden />Add all {open.length} to my calendar</Button>
          </div>
          {fresh > 0 && <p role="status" className="num mt-4 font-semibold">{fresh} new since you were last here on {fullDate(at(before))}.</p>}
        </section>
      )}

      <section className="border-t border-border bg-muted">
        <div className="shell grid gap-12 py-16 lg:grid-cols-[8fr_4fr] lg:gap-16">
          <div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-[42px]">What&apos;s coming up</h2>
            {!list.length && <p className="mt-4 text-lg">Pick something above, or add a date of your own, and it will show here.</p>}
            {months.map((m) => (
              <div key={m} className="mt-10">
                <h3 className="border-b border-foreground/20 pb-3 text-xl font-bold">{m}</h3>
                <ul>
                  {list.filter((d) => month(d.date) === m).map((d) => {
                    const ticked = done.includes(d.id), isNew = !!before && (d.added ?? "") > before;
                    return (
                      <li key={d.id} className="grid grid-cols-[56px_1fr] gap-x-4 border-b border-border py-5 sm:grid-cols-[72px_1fr]">
                        <p className="num"><span className="block text-3xl leading-none font-bold">{Number(d.date.slice(8))}</span><span className="text-[15px] text-muted-foreground">{weekday(d.date)}</span></p>
                        <div className="min-w-0">
                          <p className="num text-[15px] text-muted-foreground">{[isNew && "New", KIND[d.kind], today && away(daysTo(d.date, today)), d.approx].filter(Boolean).join(" · ")}</p>
                          <h4 className={cn("text-xl leading-snug font-bold break-words", ticked && "text-muted-foreground line-through")}>{d.title}</h4>
                          {!ticked && d.text && <p className="mt-1 max-w-[62ch]">{d.text}</p>}
                          <p className="mt-1 flex flex-wrap items-center gap-x-5 text-[15px] font-semibold text-primary">
                            {(d.kind === "do" || d.kind === "own" || ticked) && <button type="button" aria-pressed={ticked} onClick={() => set({ done: ticked ? done.filter((x) => x !== d.id) : [...done, d.id] })} className="inline-flex min-h-11 items-center gap-1.5 hover:underline"><Check aria-hidden className="size-4" />{ticked ? "Not done yet" : "Mark as done"}</button>}
                            {!ticked && <button type="button" onClick={() => download([d])} className="inline-flex min-h-11 items-center gap-1.5 hover:underline"><CalendarPlus aria-hidden className="size-4" />Add to calendar</button>}
                            {d.kind === "own" && <button type="button" onClick={() => set({ own: own.filter((o) => o.id !== d.id) })} className="inline-flex min-h-11 items-center gap-1.5 hover:underline"><X aria-hidden className="size-4" />Remove</button>}
                            {!ticked && d.link && <a href={d.link[0]} className="inline-flex min-h-11 items-center hover:underline">{d.link[1]}</a>}
                            {!ticked && d.url && <a href={d.url} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center font-normal text-muted-foreground underline-offset-4 hover:underline">Source: {d.source}</a>}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          <OwnDate min={from} onAdd={(o) => set({ own: [...own, o] })} />
        </div>
      </section>

      {changes.length > 0 && (
        <section className="shell py-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-[42px]">Rules that changed</h2>
          <p className="mt-3 max-w-[58ch] text-lg text-muted-foreground">What changed this year, and what it means for you.</p>
          <ul className="mt-8 border-t border-border">
            {changes.map((c) => (
              <li key={c.id} className="grid gap-x-10 gap-y-2 border-b border-border py-6 lg:grid-cols-[180px_1fr_1fr]">
                <p className="num text-muted-foreground">{fullDate(at(c.date))}{before && c.date > before ? " · New" : ""}</p>
                <div><h3 className="text-xl leading-snug font-bold">{c.title}</h3><p className="mt-1">{c.text}</p></div>
                <div><p>{c.means}</p><a href={c.url} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center text-[15px] text-muted-foreground underline-offset-4 hover:underline">Source: {c.source}</a></div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function OwnDate({ min, onAdd }: { min: string; onAdd: (o: Own) => void }) {
  const [note, setNote] = useState("");
  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const title = String(f.get("title") ?? "").trim(), date = String(f.get("date") ?? "");
    if (!title || !isDate(date)) { setNote("Give it a name and a date."); return; }
    if (date < min) { setNote("That date has passed. Pick one from today onwards."); return; }
    onAdd({ id: `own-${Date.now().toString(36)}`, title, date });
    setNote(`Added for ${fullDate(at(date))}.`);
    form.reset();
  };
  return (
    <form onSubmit={add} noValidate className="self-start rounded-xl border border-border bg-background p-6 lg:sticky lg:top-24">
      <h2 className="text-2xl font-bold tracking-tight">Add your own date</h2>
      <p className="mt-2 text-muted-foreground">An FD that matures, an insurance premium, your child&apos;s school fees.</p>
      <label htmlFor="own-title" className="mt-5 block font-semibold">What is it?</label>
      <Input id="own-title" name="title" maxLength={80} autoComplete="off" className="mt-2 h-12 bg-white text-lg shadow-none md:text-lg" />
      <label htmlFor="own-date" className="mt-4 block font-semibold">When?</label>
      <Input id="own-date" name="date" type="date" min={min} className="mt-2 h-12 bg-white text-lg shadow-none md:text-lg" />
      <Button type="submit" className="mt-5 h-12 w-full text-base font-semibold">Add this date</Button>
      <p role="status" className="mt-3 min-h-6 text-[15px] text-muted-foreground">{note}</p>
    </form>
  );
}

/** The next three dates, for the homepage. It uses the reader's own choices if they have made any. */
export function NextDates({ data }: { data: MoneyDates }) {
  const [state, setState] = useState<{ today: string; saved: Saved }>({ today: "", saved: EMPTY });
  useEffect(() => setState({ today: todayInIndia(), saved: load() }), []);
  const { today, saved } = state;
  const list = upcoming(data, saved.who, today || data.checked, saved.own, saved.arn).filter((d) => !saved.done.includes(d.id)).slice(0, 3);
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
