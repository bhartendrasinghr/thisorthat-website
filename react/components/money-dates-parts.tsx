"use client";

import { CalendarArrowDown, Check, Pencil, Undo2, X } from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { isDate } from "@/components/money-dates-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fullDate } from "@/lib/format";
import { daysTo, type Kind, type MoneyDate, type Own } from "@/lib/money-dates";
import { cn } from "@/lib/utils";

export const at = (date: string) => Date.parse(`${date}T00:00:00Z`);
const short = (date: string, o: Intl.DateTimeFormatOptions) => new Date(at(date)).toLocaleDateString("en-IN", { ...o, timeZone: "UTC" });
export const away = (n: number) => (n === 0 ? "Today" : n === 1 ? "Tomorrow" : n > 1 ? `In ${n} days` : n === -1 ? "Yesterday" : `${-n} days ago`);
const KIND: Partial<Record<Kind, string>> = { choice: "Only if you want to", own: "Added by you" };
const field = "mt-2 h-12 bg-white text-lg shadow-none md:text-lg";
const action = "inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline";

/** Confirmed dates are said quietly. Anything less certain gets an outline, so it can't be missed. */
export function DateStatus({ d }: { d: MoneyDate }) {
  if (d.kind === "own" || !d.status) return null;
  if (d.status === "confirmed") return <span>Confirmed date</span>;
  return <span className="rounded border border-dashed border-foreground/60 px-2 font-semibold text-foreground">{d.note}</span>;
}

/** An outside link that says it opens in a new tab. */
export function Out({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener" className="underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">{children}<span className="sr-only"> (opens in a new tab)</span></a>;
}

type Item = { d: MoneyDate; today: string; before: string; done?: boolean; onDone: (d: MoneyDate) => void; onRemove: (d: MoneyDate) => void; onEdit: (o: Own) => void; onDownload: (d: MoneyDate) => void };
export function DateItem({ d, today, before, done, onDone, onRemove, onEdit, onDownload }: Item) {
  const [editing, setEditing] = useState(false);
  const edit = useRef<HTMLButtonElement>(null), was = useRef(false);
  // Closing the form puts the reader back on the button that opened it.
  useEffect(() => { if (was.current && !editing) edit.current?.focus(); was.current = editing; }, [editing]);
  const left = today ? daysTo(d.date, today) : 0;
  const canTick = d.kind === "do" || d.kind === "choice" || d.kind === "own" || done;
  const about = <span className="sr-only">{d.title}</span>;
  const tag = !before ? "" : d.moved && d.moved.on > before ? "Date changed" : (d.added ?? "") > before ? "New" : "";
  return (
    <li className="grid grid-cols-[56px_1fr] gap-x-4 border-b border-border py-5 sm:grid-cols-[72px_1fr]">
      <p className="num"><span className="sr-only">{fullDate(at(d.date))}</span><span aria-hidden><span className="block text-3xl leading-none font-bold">{Number(d.date.slice(8))}</span><span className="block text-[15px] text-muted-foreground">{short(d.date, { month: "short" })}</span><span className="block text-[15px] text-muted-foreground">{short(d.date, { weekday: "short" })}</span></span></p>
      <div className="min-w-0">
        <h4 className={cn("text-xl leading-snug font-bold break-words", done && "text-muted-foreground line-through")}>{d.title}</h4>
        <p className="num mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-muted-foreground">
          {tag && <span className="font-semibold text-primary">{tag}</span>}
          {today && <span className={cn(!done && left >= 0 && left <= 7 && d.kind !== "watch" && d.kind !== "know" && "font-semibold text-foreground")}>{away(left)}</span>}
          {KIND[d.kind] && <span>{KIND[d.kind]}</span>}
          <DateStatus d={d} />
        </p>
        {!done && d.moved && <p className="mt-2 font-semibold">This date moved. It was {fullDate(at(d.moved.from))}.</p>}
        {!done && d.applies && <p className="mt-2 max-w-[62ch]"><strong>For you if</strong> {d.applies}</p>}
        {!done && d.text && <p className="mt-1 max-w-[62ch]">{d.text}</p>}
        {!done && d.url && (
          <p className="num mt-2 max-w-[62ch] text-[15px] text-muted-foreground">Source: <Out href={d.url}>{d.source}</Out>{d.also && <>, <Out href={d.also[1]}>{d.also[0]}</Out></>}. {d.checked && `Checked ${fullDate(at(d.checked))}.`}</p>
        )}
        {editing ? (
          <OwnForm own={{ id: d.id, title: d.title, date: d.date }} min={today} onCancel={() => setEditing(false)} onSave={(o) => { onEdit(o); setEditing(false); }} />
        ) : (
          <p className="mt-1 flex flex-wrap items-center gap-x-5 text-[15px]">
            {canTick && <button type="button" onClick={() => onDone(d)} className={action}>{done ? <Undo2 aria-hidden className="size-4" /> : <Check aria-hidden className="size-4" />}{done ? "Not done yet" : "Mark as done"}{about}</button>}
            {!done && left >= 0 && <button type="button" onClick={() => onDownload(d)} className={action}><CalendarArrowDown aria-hidden className="size-4" />Download for calendar{about}</button>}
            {d.kind === "own" && !done && <button ref={edit} type="button" onClick={() => setEditing(true)} className={action}><Pencil aria-hidden className="size-4" />Edit{about}</button>}
            {d.kind === "own" && <button type="button" onClick={() => onRemove(d)} className={action}><X aria-hidden className="size-4" />Remove{about}</button>}
            {!done && d.link && <a href={d.link[0]} className={action}>{d.link[1]}</a>}
          </p>
        )}
      </div>
    </li>
  );
}

/** Adds a date, or edits one when it is given `own`. */
export function OwnForm({ own, min, onSave, onCancel }: { own?: Own; min: string; onSave: (o: Own) => void; onCancel?: () => void }) {
  const id = useId();
  const [error, setError] = useState<{ on: "title" | "date"; text: string } | null>(null);
  const title = useRef<HTMLInputElement>(null), date = useRef<HTMLInputElement>(null);
  useEffect(() => { if (own) title.current?.focus(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const fail = (on: "title" | "date", text: string) => { setError({ on, text }); (on === "title" ? title : date).current?.focus(); };
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, t = title.current!.value.trim(), d = date.current!.value;
    if (!t) return fail("title", "Give it a name.");
    if (!isDate(d)) return fail("date", "Pick a full date.");
    if (d < min && d !== own?.date) return fail("date", "That date has passed. Pick today or later.");
    setError(null);
    onSave({ id: own?.id ?? `own-${Date.now().toString(36)}`, title: t, date: d });
    if (!own) form.reset();
  };
  const problem = (on: "title" | "date") => ({ "aria-invalid": error?.on === on || undefined, "aria-describedby": error?.on === on ? `${id}-error` : undefined });
  return (
    <form onSubmit={save} noValidate className={own ? "mt-3 max-w-md" : ""} onKeyDown={(e) => { if (e.key === "Escape") onCancel?.(); }}>
      <label htmlFor={`${id}-title`} className="mt-5 block font-semibold">What is it?</label>
      <Input ref={title} id={`${id}-title`} name="title" defaultValue={own?.title} maxLength={80} autoComplete="off" required {...problem("title")} className={field} />
      <label htmlFor={`${id}-date`} className="mt-4 block font-semibold">When?</label>
      <Input ref={date} id={`${id}-date`} name="date" type="date" defaultValue={own?.date} min={min || undefined} required {...problem("date")} className={field} />
      <p id={`${id}-error`} role="alert" className="mt-2 font-semibold text-destructive empty:hidden">{error?.text}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button type="submit" className={cn("h-12 px-5 text-base font-semibold", !own && "w-full")}>{own ? "Save changes" : "Add this date"}</Button>
        {own && <Button type="button" variant="outline" onClick={onCancel} className="h-12 px-5 text-base font-semibold">Cancel</Button>}
      </div>
    </form>
  );
}

/** What just happened, with a way back. It stays until the reader closes it or does something else. */
export type Said = { text: string; undo?: () => void; focus?: boolean };
export function Notice({ said, onClose }: { said: Said | null; onClose: () => void }) {
  const undo = useRef<HTMLButtonElement>(null);
  // The button just pressed has gone from the page, so keyboard readers land on Undo instead of the top.
  useEffect(() => { if (said?.focus) undo.current?.focus({ preventScroll: true }); }, [said]);
  return (
    <div className={cn("fixed inset-x-4 bottom-4 z-40 mx-auto max-w-xl", !said && "pointer-events-none")}>
      <div className={cn(said && "on-ink flex flex-wrap items-center gap-x-4 rounded-xl bg-foreground py-2 pr-2 pl-5 text-white shadow-lg")}>
        <p role="status" className="min-w-0 flex-1 break-words">{said?.text}</p>
        {said?.undo && <button ref={undo} type="button" onClick={said.undo} className="min-h-11 rounded-lg px-3 font-semibold underline underline-offset-4">Undo</button>}
        {said && <button type="button" onClick={onClose} aria-label="Close this message" className="grid size-11 place-items-center rounded-lg"><X aria-hidden className="size-5" /></button>}
      </div>
    </div>
  );
}
