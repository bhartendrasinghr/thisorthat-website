"use client";

import { CalendarPlus, Pencil, Printer, X } from "lucide-react";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { fullDate, track } from "@/lib/format";
import { addMonths, toCalendar, todayInIndia } from "@/lib/money-dates";
import { add, ANSWERS, type Answer, check, clean, type Draft, edit, EMPTY, QUESTIONS, type Reason } from "@/lib/reasons";

const KEY = "tot-reasons";
const link = "inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline";
const card = "rounded-xl border border-border bg-background p-6";
const day = (d: string) => fullDate(Date.parse(`${d}T00:00:00Z`));

/** What the reader wrote. It stays in this page, and in this browser only if they ask us to keep it. */
export function Reasons() {
  const [list, setList] = useState<Reason[]>([]);
  const [keep, setKeep] = useState(false);
  const [ready, setReady] = useState(false);
  const [unsaved, setUnsaved] = useState(false);
  const [sheet, setSheet] = useState<"filled" | "blank">("filled");
  const [clearing, setClearing] = useState(false);
  const [said, setSaid] = useState("");
  const [added, setAdded] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) { setList(clean(JSON.parse(s))); setKeep(true); }
    } catch { /* nothing usable was saved */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      if (keep) localStorage.setItem(KEY, JSON.stringify(list));
      else localStorage.removeItem(KEY);
    } catch { if (keep) { setKeep(false); setSaid("This browser won’t let us keep a copy. Print your list before you close the page."); } }
  }, [list, keep, ready]);
  // Closing the page would lose the list, so the browser asks first.
  useEffect(() => {
    if (keep || !unsaved || !list.length) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [keep, unsaved, list.length]);

  const change = (next: Reason[], say: string) => { setList(next); setUnsaved(true); setSaid(say); setAdded(""); };
  const print = (which: "filled" | "blank") => {
    flushSync(() => setSheet(which));
    track("reasons_print", { sheet: which });
    window.print();
    if (which === "filled") setUnsaved(false);
    setSheet("filled");
  };
  const remind = () => {
    const today = todayInIndia(), date = addMonths(today, 6);
    const file = toCalendar([{ id: `reasons-${date}`, date, who: [], kind: "own", title: "Read why I bought each investment", text: "Go through your list and ask if each reason is still true.", source: "", url: "", checked: "" }], today);
    const url = URL.createObjectURL(new Blob([file], { type: "text/calendar;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: "read-my-reasons.ics" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    track("reasons_reminder", {});
    setSaid(`Calendar file downloaded for ${day(date)}. Open it to add the reminder.`);
  };
  const clear = () => { setList([]); setKeep(false); setUnsaved(false); setClearing(false); setSaid("Your list has been cleared from this page and this browser."); };

  return (
    <>
      <section className="shell grid gap-12 pb-16 lg:grid-cols-[8fr_4fr] lg:gap-16" aria-labelledby="rs-write">
        <div className={`${card} sm:p-8`}>
          <h2 id="rs-write" className="text-2xl font-bold tracking-tight sm:text-3xl">{list.length ? "Add another" : "Start with one"}</h2>
          <Form button="Add to my list" onSave={(d) => { change(add(list, d, todayInIndia(), `r-${Date.now().toString(36)}`), ""); setAdded(d.name.trim()); track("reasons_add", {}); }} />
          <p role="status" className="mt-4 text-lg empty:hidden">{added && <><strong className="break-words">{added}</strong> is in <a href="#rs-list" className="font-semibold text-primary underline underline-offset-4">your list</a>.{!keep && " To find it here next time, turn on “Keep a copy in this browser” next to the list."}</>}</p>
        </div>
        <div className="space-y-6 self-start">
          <div className={card}>
            <h2 className="text-xl font-bold">Your words stay with you</h2>
            <p className="mt-1 text-muted-foreground">What you type is not sent to us or to anyone else. You don’t need to write amounts, folio numbers or passwords.</p>
          </div>
          <div className={card}>
            <h2 className="text-xl font-bold">Prefer paper?</h2>
            <p className="mt-1 text-muted-foreground">Print a blank page and fill it in by hand.</p>
            <Button variant="outline" onClick={() => print("blank")} className="mt-4 h-auto min-h-12 w-full text-base font-semibold whitespace-normal"><Printer aria-hidden />Print a blank page</Button>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-muted" aria-labelledby="rs-list">
        <div className="shell grid gap-12 py-16 lg:grid-cols-[8fr_4fr] lg:gap-16">
          <div>
            <h2 id="rs-list" ref={heading} tabIndex={-1} className="text-3xl font-bold tracking-tight outline-none sm:text-[42px]">Your list</h2>
            {list.length === 0
              ? <p className="mt-3 max-w-[58ch] text-lg text-muted-foreground">Nothing here yet. Each fund or share you add will appear here with your reason and the day you wrote it.</p>
              : <ul className="mt-8 space-y-6">{list.map((r) => <Item key={r.id} r={r}
                  onAnswer={(a) => { change(check(list, r.id, a, todayInIndia()), ""); track("reasons_check", {}); }}
                  onEdit={(d) => change(edit(list, r.id, d, todayInIndia()), "Your change is saved in the list.")}
                  onRemove={() => { change(list.filter((x) => x.id !== r.id), `${r.name} removed from your list.`); heading.current?.focus(); }} />)}</ul>}
          </div>
          <div className="space-y-6 self-start lg:sticky lg:top-24">
            <div className={card}>
              <div className="flex items-start justify-between gap-4">
                <label htmlFor="rs-keep"><span className="text-xl font-bold">Keep a copy in this browser</span><span className="mt-1 block text-muted-foreground">So your list is here when you come back. Leave this off if other people use this phone or computer.</span></label>
                <Switch id="rs-keep" checked={keep} onCheckedChange={(on) => { setKeep(on); setSaid(on ? "Your list is now kept in this browser." : "The copy in this browser has been removed. Your list stays here until you close the page."); }} />
              </div>
              {clearing
                ? <div className="mt-4"><p className="font-semibold">Clear everything you wrote? This can’t be undone.</p><p className="flex gap-5"><button type="button" autoFocus onClick={clear} className={link}>Yes, clear it</button><button type="button" onClick={() => setClearing(false)} className={link}>No, keep it</button></p></div>
                : (list.length > 0 || keep) && <button type="button" onClick={() => setClearing(true)} className={`${link} mt-3`}><X aria-hidden className="size-4" />Clear my list</button>}
            </div>
            <div className={card}>
              <h2 className="text-xl font-bold">Read it again in six months</h2>
              <p className="mt-1 text-muted-foreground">This downloads a calendar reminder. It holds nothing from your list.</p>
              <button type="button" onClick={remind} className={`${link} mt-2`}><CalendarPlus aria-hidden className="size-4" />Remind me in six months</button>
            </div>
            <div className={card}>
              <h2 className="text-xl font-bold">Print your list</h2>
              <Button disabled={!list.length} onClick={() => print("filled")} className="mt-4 h-auto min-h-12 w-full text-base font-semibold whitespace-normal"><Printer aria-hidden />Print my list</Button>
              <p className="mt-3 text-[15px] text-muted-foreground">If nothing happens, open this page in Safari or Chrome. Printing often doesn’t work inside WhatsApp or Instagram.</p>
            </div>
            <p role="status" className="min-h-6 font-semibold">{said}</p>
          </div>
        </div>
      </section>
      {ready && createPortal(<Sheet list={list} blank={sheet === "blank"} />, document.body)}
    </>
  );
}

function Form({ start = EMPTY, button, onSave, onCancel }: { start?: Draft; button: string; onSave: (d: Draft) => void; onCancel?: () => void }) {
  const id = useId(), [d, setD] = useState<Draft>(start), [missing, setMissing] = useState(false);
  const first = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (onCancel) first.current?.focus(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!d.name.trim()) { setMissing(true); first.current?.focus(); return; }
    onSave(d);
    if (!onCancel) { setD(EMPTY); first.current?.focus(); }
  };
  return (
    <form onSubmit={save} noValidate className="mt-6 space-y-6">
      {QUESTIONS.map((q) => {
        const bad = q.key === "name" && missing;
        const says = [q.hint && `${id}-${q.key}-hint`, bad && `${id}-${q.key}-bad`].filter(Boolean).join(" ");
        return (
          <div key={q.key}>
            <label htmlFor={`${id}-${q.key}`} className="text-lg font-semibold">{q.label}</label>
            {q.hint && <p id={`${id}-${q.key}-hint`} className="text-muted-foreground">{q.hint}</p>}
            <textarea ref={q.key === "name" ? first : undefined} id={`${id}-${q.key}`} value={d[q.key]} rows={q.key === "why" || q.key === "wrong" ? 2 : 1} maxLength={q.key === "name" ? 120 : 400} autoComplete="off"
              onKeyDown={(e) => { if (q.key === "name" && e.key === "Enter") e.preventDefault(); }}
              onChange={(e) => { setD({ ...d, [q.key]: e.target.value }); if (q.key === "name") setMissing(false); }}
              aria-describedby={says || undefined} aria-invalid={bad || undefined}
              className="mt-1.5 block field-sizing-content min-h-12 w-full resize-none rounded-md border border-input bg-white px-3 py-2.5 text-lg outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-[#c21b18]" />
            {bad && <p id={`${id}-${q.key}-bad`} role="alert" className="mt-1.5 font-semibold text-[#c21b18]">Write the name of the fund or share first.</p>}
          </div>
        );
      })}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <Button type="submit" className="h-auto min-h-12 px-6 text-base font-semibold">{button}</Button>
        {onCancel && <button type="button" onClick={onCancel} className={link}>Cancel</button>}
      </div>
    </form>
  );
}

function Item({ r, onAnswer, onEdit, onRemove }: { r: Reason; onAnswer: (a: Answer) => void; onEdit: (d: Draft) => void; onRemove: () => void }) {
  const [editing, setEditing] = useState(false), [removing, setRemoving] = useState(false), [answered, setAnswered] = useState<Answer | null>(null);
  const change = useRef<HTMLButtonElement>(null);
  const close = () => { flushSync(() => setEditing(false)); change.current?.focus(); };
  if (editing) return <li className={card}><h3 className="text-2xl font-bold">Change {r.name}</h3><Form start={r} button="Save the change" onSave={(d) => { onEdit({ name: d.name, why: d.why, goal: d.goal, wrong: d.wrong }); close(); }} onCancel={close} /></li>;
  const last = r.checks.at(-1);
  return (
    <li className={`${card} sm:p-8`}>
      <h3 className="text-2xl font-bold break-words">{r.name}</h3>
      {r.written && <p className="num mt-1 text-[15px] text-muted-foreground">Written on {day(r.written)}{r.changed && `, changed on ${day(r.changed)}`}</p>}
      <dl className="mt-5 space-y-4">
        <div><dt className="text-[15px] text-muted-foreground">Why you bought it</dt><dd className={r.why ? "text-xl leading-snug break-words whitespace-pre-line" : "text-lg text-muted-foreground"}>{r.why || "Left empty. This one may need an hour of your attention."}</dd></div>
        {r.goal && <div><dt className="text-[15px] text-muted-foreground">What the money is for</dt><dd className="text-lg break-words whitespace-pre-line">{r.goal}</dd></div>}
        {r.wrong && <div><dt className="text-[15px] text-muted-foreground">What would show you were wrong</dt><dd className="text-lg break-words whitespace-pre-line">{r.wrong}</dd></div>}
      </dl>
      {r.why && (
        <div className="mt-6 border-t border-border pt-5" role="group" aria-label={`Is your reason for ${r.name} still true?`}>
          <p className="text-lg font-semibold">Is your reason still true today?</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {ANSWERS.map((a) => <Button key={a.key} variant="outline" aria-pressed={answered === a.key} onClick={() => { setAnswered(a.key); onAnswer(a.key); }} className="h-auto min-h-11 px-5 text-base font-semibold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">{a.label}</Button>)}
          </div>
          <p role="status" className="mt-3 text-muted-foreground empty:hidden">{answered ? ANSWERS.find((a) => a.key === answered)!.said : last ? `${ANSWERS.find((a) => a.key === last.answer)!.noted} on ${day(last.date)}.` : ""}</p>
        </div>
      )}
      {removing
        ? <div className="mt-4"><p className="font-semibold">Remove this from your list?</p><p className="flex gap-5"><button type="button" autoFocus onClick={onRemove} className={link}>Yes, remove it</button><button type="button" onClick={() => setRemoving(false)} className={link}>No, keep it</button></p></div>
        : <p className="mt-4 flex flex-wrap gap-x-6"><button ref={change} type="button" onClick={() => { setAnswered(null); setEditing(true); }} className={link}><Pencil aria-hidden className="size-4" />Change<span className="sr-only"> {r.name}</span></button><button type="button" onClick={() => setRemoving(true)} className={link}><X aria-hidden className="size-4" />Remove<span className="sr-only"> {r.name}</span></button></p>}
    </li>
  );
}

/** The printed page. It sits beside the site in the document, and print hides everything else. */
function Sheet({ list, blank }: { list: Reason[]; blank: boolean }) {
  const rows = blank ? Array.from({ length: 9 }, () => null) : list;
  return (
    <div className="family-sheet reasons-sheet" aria-hidden="true">
      <p className="fs-title">Why I bought it</p>
      <p className="fs-sub">{blank ? "Written on ____ / ____ / ________." : `Printed on ${day(todayInIndia())}.`} Read this before you look at the price.</p>
      <table>
        <thead><tr>{QUESTIONS.map((q) => <th key={q.key}>{q.blanks}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={r?.id ?? i}>{QUESTIONS.map((q) => <td key={q.key}>{r?.[q.key]}</td>)}</tr>)}</tbody>
      </table>
      <p className="fs-foot">thisorthatshow.in/why-i-bought-it.html</p>
    </div>
  );
}
