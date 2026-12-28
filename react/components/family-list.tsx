"use client";

import { CalendarPlus, Plus, Printer, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { clean, type FamilyList, type FieldDef, filled, type Row, type SectionDef, total } from "@/lib/family-list";
import { LIST_TEXT, type ListText, sectionsIn, warning } from "@/lib/family-list-text";
import { fullDate, track } from "@/lib/format";
import { hindiDate, type Lang } from "@/lib/lang";
import { addMonths, toCalendar, todayInIndia } from "@/lib/money-dates";

const KEY = "tot-family-list";
const link = "inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline";
const blank = (s: SectionDef): Row => ({ id: `${s.key}-${Math.random().toString(36).slice(2, 9)}`, ...Object.fromEntries(s.fields.map((f) => [f.key, ""])) }) as Row;

const day = (date: string, lang: Lang) => (lang === "hi" ? hindiDate : fullDate)(Date.parse(`${date}T00:00:00Z`));

/** What the reader typed. It stays in this page, and in this browser only if they ask us to keep it. */
export function FamilyMoneyList({ lang = "en" }: { lang?: Lang }) {
  const t = LIST_TEXT[lang], sections = sectionsIn(lang);
  const [list, setList] = useState<FamilyList>(() => clean({}));
  const [keep, setKeep] = useState(false);
  const [ready, setReady] = useState(false);
  const [sheet, setSheet] = useState<"filled" | "blank">("filled");
  const [clearing, setClearing] = useState(false);
  const [said, setSaid] = useState("");
  const [unsaved, setUnsaved] = useState(false);
  const count = total(list);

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
    } catch { if (keep) { setKeep(false); setSaid(LIST_TEXT[lang].cantKeep); } }
  }, [list, keep, ready, lang]);
  // Closing the page would lose the list, so the browser asks first.
  useEffect(() => {
    if (keep || !unsaved || !count) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [keep, unsaved, count]);

  const change = (s: SectionDef, rows: Row[]) => { setList((l) => ({ ...l, [s.key]: rows })); setUnsaved(true); setSaid(""); };
  const print = (which: "filled" | "blank") => {
    flushSync(() => setSheet(which));
    track("family_list_print", { sheet: which });
    window.print();
    if (which === "filled") setUnsaved(false);
    setSheet("filled");
  };
  const remind = () => {
    const today = todayInIndia(), date = addMonths(today, 12);
    const file = toCalendar([{ id: `family-list-${date}`, date, who: [], kind: "own", title: t.remindTitle, text: t.remindText, source: "", url: "", checked: "" }], today);
    const url = URL.createObjectURL(new Blob([file], { type: "text/calendar;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: "family-money-list-reminder.ics" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    track("family_list_reminder", {});
    setSaid(t.reminded(day(date, lang)));
  };
  const clear = () => { setList(clean({})); setKeep(false); setUnsaved(false); setClearing(false); setSaid(t.cleared); };

  return (
    <>
      <section className="shell pb-12" aria-labelledby="fl-safe">
        <div className="grid gap-x-12 gap-y-6 rounded-xl border border-border bg-background p-6 sm:p-8 lg:grid-cols-[7fr_5fr] lg:items-center">
          <div>
            <h2 id="fl-safe" className="text-2xl font-bold tracking-tight">{t.before}</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-lg">
              {t.rules.map((x) => <li key={x}>{x}</li>)}
            </ul>
          </div>
          <div className="lg:text-right">
            <Button variant="outline" onClick={() => print("blank")} className="h-auto min-h-12 px-6 text-base font-semibold whitespace-normal"><Printer aria-hidden />{t.printBlank}</Button>
            <p className="mt-2 text-[15px] text-muted-foreground">{t.byHand}</p>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-muted">
        <div className="shell grid gap-12 py-16 lg:grid-cols-[8fr_4fr] lg:gap-16">
          <div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-[42px]">{t.fill}</h2>
            <p className="mt-3 max-w-[58ch] text-lg text-muted-foreground">{t.fillHint}</p>
            <div className="mt-8 border-t border-foreground/20">
              {sections.map((s, i) => <Section key={s.key} s={s} t={t} lang={lang} rows={list[s.key]} open={i === 0} onChange={(r) => change(s, r)} />)}
            </div>
          </div>
          <div className="space-y-6 self-start lg:sticky lg:top-24">
            <div className="rounded-xl border border-border bg-background p-6">
              <h2 className="text-2xl font-bold tracking-tight">{t.print}</h2>
              <p className="num mt-2 text-muted-foreground">{count === 0 ? t.nothing : t.lines(count)}</p>
              <Button disabled={!count} onClick={() => print("filled")} className="mt-4 h-auto min-h-12 w-full text-base font-semibold whitespace-normal"><Printer aria-hidden />{t.printMine}</Button>
              <p className="mt-3 text-[15px] text-muted-foreground">{t.printHelp}</p>
            </div>
            <div className="rounded-xl border border-border bg-background p-6">
              <div className="flex items-start justify-between gap-4">
                <label htmlFor="fl-keep"><span className="text-xl font-bold">{t.keep}</span><span className="mt-1 block text-muted-foreground">{t.keepHint}</span></label>
                <Switch id="fl-keep" checked={keep} onCheckedChange={(on) => { setKeep(on); setSaid(on ? t.kept : t.notKept); }} />
              </div>
              {clearing
                ? <div className="mt-4"><p className="font-semibold">{t.clearAsk}</p><p className="flex gap-5"><button type="button" autoFocus onClick={clear} className={link}>{t.clearYes}</button><button type="button" onClick={() => setClearing(false)} className={link}>{t.clearNo}</button></p></div>
                : (count > 0 || keep) && <button type="button" onClick={() => setClearing(true)} className={`${link} mt-3`}><X aria-hidden className="size-4" />{t.clear}</button>}
            </div>
            <div className="rounded-xl border border-border bg-background p-6">
              <h2 className="text-xl font-bold">{t.yearly}</h2>
              <p className="mt-1 text-muted-foreground">{t.yearlyHint}</p>
              <button type="button" onClick={remind} className={`${link} mt-2`}><CalendarPlus aria-hidden className="size-4" />{t.remind}</button>
            </div>
            <p role="status" className="min-h-6 font-semibold">{said}</p>
          </div>
        </div>
      </section>
      {ready && createPortal(<Sheet t={t} lang={lang} list={list} blank={sheet === "blank"} />, document.body)}
    </>
  );
}

function Section({ s, t, lang, rows, open, onChange }: { s: SectionDef; t: ListText; lang: Lang; rows: Row[]; open: boolean; onChange: (rows: Row[]) => void }) {
  const [first] = useState(() => ({ ...blank(s), id: `${s.key}-first` }) as Row);
  const box = useRef<HTMLDivElement>(null), focus = useRef(false);
  const shown = rows.length ? rows : [first];
  const n = filled(s, { [s.key]: rows }).length;
  // A new line takes the reader to its first box.
  useEffect(() => { if (focus.current) { focus.current = false; box.current?.querySelector<HTMLInputElement>("fieldset:last-of-type input")?.focus(); } }, [rows.length]);
  return (
    <details open={open} className="group border-b border-foreground/20">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
        <h3 className="text-xl font-bold">{s.title}</h3>
        <span className="num flex shrink-0 items-center gap-3 text-muted-foreground">{n > 0 && t.added(n)}<Plus aria-hidden className="size-5 text-primary transition-transform group-open:rotate-45" /></span>
      </summary>
      <div ref={box} className="pb-8">
        <p className="max-w-[58ch] text-muted-foreground">{s.hint}</p>
        {shown.map((r, i) => (
          <fieldset key={r.id} className="mt-5 rounded-xl border border-border bg-background p-5">
            <legend className="sr-only">{t.line(s.title, i + 1)}</legend>
            <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
              {s.fields.map((f) => <Box key={f.key} f={f} lang={lang} value={r[f.key] ?? ""} onChange={(v) => onChange(shown.map((x) => (x.id === r.id ? ({ ...x, [f.key]: v } as Row) : x)))} />)}
            </div>
            {rows.length > 0 && <button type="button" onClick={() => onChange(rows.filter((x) => x.id !== r.id))} className={`${link} mt-2`}><X aria-hidden className="size-4" />{t.remove}<span className="sr-only"> {t.removeLine(s.title, i + 1)}</span></button>}
          </fieldset>
        ))}
        <button type="button" onClick={() => { focus.current = true; onChange([...shown, blank(s)]); }} className={`${link} mt-3`}><Plus aria-hidden className="size-4" />{t.another(s.one)}</button>
      </div>
    </details>
  );
}

function Box({ f, lang, value, onChange }: { f: FieldDef; lang: Lang; value: string; onChange: (v: string) => void }) {
  const id = useId(), wrong = warning(f, value, lang);
  return (
    <div>
      <label htmlFor={id} className="font-semibold">{f.label}</label>
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} type={f.phone ? "tel" : "text"} inputMode={f.key === "last4" ? "numeric" : undefined} maxLength={120} autoComplete="off" spellCheck={false}
        aria-describedby={wrong ? `${id}-say` : undefined} aria-invalid={!!wrong || undefined} className="mt-1.5 h-12 bg-white text-lg shadow-none md:text-lg" />
      <p id={`${id}-say`} role="status" className={wrong ? "mt-1.5 text-[15px] font-semibold text-[#c21b18]" : "sr-only"}>{wrong}</p>
    </div>
  );
}

/** The printed page. It sits beside the site in the document, and print hides everything else. */
function Sheet({ t, lang, list, blank: empty }: { t: ListText; lang: Lang; list: FamilyList; blank: boolean }) {
  const parts = sectionsIn(lang).filter((s) => empty || filled(s, list).length > 0);
  return (
    <div className="family-sheet" lang={lang} aria-hidden="true">
      <p className="fs-title">{t.sheet}</p>
      <p className="fs-sub">{t.checkedOn} {empty ? "____ / ____ / ________" : day(todayInIndia(), lang)}{lang === "hi" ? "।" : "."} {t.sheetRule}</p>
      {parts.map((s) => {
        const rows = empty ? Array.from({ length: s.blanks }, () => null) : filled(s, list);
        return (
          <table key={s.key}>
            <caption>{s.title}</caption>
            <thead><tr>{s.fields.map((f) => <th key={f.key} data-f={f.key}>{f.label}</th>)}</tr></thead>
            <tbody>{rows.map((r, i) => <tr key={r?.id ?? i}>{s.fields.map((f) => <td key={f.key}>{r?.[f.key]}</td>)}</tr>)}</tbody>
          </table>
        );
      })}
      <p className="fs-foot">thisorthatshow.in/{t.page}</p>
    </div>
  );
}
