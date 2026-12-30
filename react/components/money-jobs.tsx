"use client";

import { ArrowRight, CalendarPlus, Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/format";
import { toCalendar, todayInIndia } from "@/lib/money-dates";
import { cleanTicks, type Job, JOBS, monthOf, tick, type Ticks, yearAhead } from "@/lib/money-jobs";

const KEY = "tot-money-jobs";
const link = "inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline";

/** This month's job first, then the year. Ticks stay in this browser. */
export function MoneyJobs() {
  const [today, setToday] = useState("");
  const [ticks, setTicks] = useState<Ticks>({});
  const [said, setSaid] = useState("");
  const [kept, setKept] = useState(true);
  const rows = useRef<(HTMLDetailsElement | null)[]>([]);
  useEffect(() => {
    try { setTicks(cleanTicks(JSON.parse(localStorage.getItem(KEY) ?? "{}"))); } catch { /* nothing usable was saved */ }
    setToday(todayInIndia());
    const wake = () => { if (!document.hidden) setToday(todayInIndia()); };
    document.addEventListener("visibilitychange", wake);
    return () => document.removeEventListener("visibilitychange", wake);
  }, []);

  const year = today.slice(0, 4), now = today ? monthOf(today) : -1, done = ticks[year] ?? [];
  const toggle = (m: number) => {
    const next = tick(ticks, year, m);
    setTicks(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { setKept(false); }
    if (next[year].includes(m)) track("money_job_done", {}); // never which job
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([toCalendar(yearAhead(today), today)], { type: "text/calendar;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: "one-money-job-a-month.ics" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    track("money_jobs_calendar", {});
    setSaid("Calendar file downloaded. Open it to add the twelve reminders.");
  };

  return (
    <>
      <section className="shell grid gap-8 pb-16 lg:grid-cols-[8fr_4fr] lg:gap-16" aria-labelledby="mj-now">
        <div className="min-h-[34rem] rounded-xl border border-border bg-background p-6 sm:min-h-[30rem] sm:p-10">
          {now >= 0 && <>
            <p className="font-semibold text-primary">Your job for {JOBS[now].month}</p>
            <h2 id="mj-now" className="mt-2 text-3xl leading-tight font-bold tracking-tight sm:text-[42px]">{JOBS[now].title}</h2>
            <Body job={JOBS[now]} big />
            <Done on={done.includes(now)} name={JOBS[now].title} onClick={() => toggle(now)} />
            <p className="mt-8 border-t border-border pt-5 text-muted-foreground">Next, in {JOBS[(now + 1) % 12].month}: <a href={`#${JOBS[(now + 1) % 12].month.toLowerCase()}`} onClick={() => { const row = rows.current[(now + 1) % 12]; if (row) row.open = true; }} className="font-semibold text-primary underline underline-offset-4">{JOBS[(now + 1) % 12].title}</a></p>
          </>}
        </div>
        <div className="self-start rounded-xl border border-border bg-background p-6">
          <h2 className="text-xl font-bold">Put the year in your calendar</h2>
          <p className="mt-1 text-muted-foreground">You get one reminder a month, for the first Saturday. This downloads a file. Open it, and your calendar app will offer to add all twelve.</p>
          <Button disabled={!today} onClick={download} className="mt-4 h-auto min-h-12 w-full text-base font-semibold whitespace-normal"><CalendarPlus aria-hidden />Download the reminders</Button>
          <p role="status" className="mt-3 font-semibold empty:hidden">{said}</p>
        </div>
      </section>

      <section className="border-t border-border bg-muted" aria-labelledby="mj-year">
        <div className="shell py-16">
          <h2 id="mj-year" className="text-3xl font-bold tracking-tight sm:text-[42px]">The whole year</h2>
          <p className="mt-3 max-w-[58ch] text-lg text-muted-foreground">Start in any month. If you miss one, do it when you can.</p>
          <p role="status" className="num mt-4 min-h-7 text-lg font-semibold">{today && (done.length === 0 ? `None ticked in ${year} yet.` : done.length === 12 ? `All twelve done in ${year}.` : `${done.length} of 12 done in ${year}.`)}</p>
          <ol className="mt-6 max-w-4xl border-t border-border">
            {JOBS.map((j, m) => (
              <li key={j.month} className="border-b border-border">
                <details ref={(el) => { rows.current[m] = el; }} id={j.month.toLowerCase()} className="group scroll-mt-24">
                  <summary className="flex cursor-pointer list-none items-center gap-4 py-5 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-6">
                      <span className="block shrink-0 text-muted-foreground sm:w-28">{j.month}</span>
                      <span className="block text-xl leading-snug font-bold">{j.title}</span>
                    </span>
                    {done.includes(m) ? <span className="flex items-center gap-1 font-semibold text-primary"><Check aria-hidden className="size-4" />Done</span> : m === now && <span className="shrink-0 font-semibold text-primary">Now</span>}
                    <ChevronDown aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                  </summary>
                  <div className="pb-8 sm:pl-34">
                    <Body job={j} />
                    <Done on={done.includes(m)} name={j.title} onClick={() => toggle(m)} disabled={!today} />
                  </div>
                </details>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-[62ch] text-muted-foreground">{kept ? "Your ticks are kept in this browser only. They start again each January." : "This browser won’t let us keep your ticks, so they will be gone when you close the page."}</p>
        </div>
      </section>
    </>
  );
}

function Body({ job, big = false }: { job: Job; big?: boolean }) {
  return (
    <>
      <p className={big ? "mt-3 max-w-[52ch] text-xl text-muted-foreground" : "mt-2 text-muted-foreground"}>{job.why}</p>
      <ol className={`${big ? "mt-6 space-y-3 text-lg" : "mt-4 space-y-2"} list-decimal pl-6 marker:font-semibold marker:text-muted-foreground`}>{job.steps.map((s) => <li key={s} className="pl-1">{s}</li>)}</ol>
      <ul className="mt-4">{job.links.map(([href, label]) => <li key={href}><a href={href} className={link}>{label}<ArrowRight aria-hidden className="size-4 shrink-0" /></a></li>)}</ul>
    </>
  );
}

function Done({ on, name, onClick, disabled }: { on: boolean; name: string; onClick: () => void; disabled?: boolean }) {
  return (
    <Button variant="outline" aria-pressed={on} disabled={disabled} onClick={onClick} className="mt-5 h-auto min-h-11 px-5 text-base font-semibold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
      {on && <Check aria-hidden />}{on ? "Done" : "Mark as done"}<span className="sr-only">: {name}</span>
    </Button>
  );
}
