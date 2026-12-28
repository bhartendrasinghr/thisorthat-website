"use client";

import type { ReactNode } from "react";
import { inr, shortINR } from "@/lib/format";
import { covers, houseIncome } from "@/lib/house-income";
import { HOUSE_TEXT, type HouseText } from "@/lib/house-income-text";
import type { Lang } from "@/lib/lang";
import { Band, Bar, Choice, Field, MoreFields, Note, useCalc } from "./kit";

const SPECS = {
  house: { label: "What the house is worth", min: 2_000_000, max: 100_000_000, step: 500_000, start: 15_000_000, prefix: "₹", wide: true, typedMax: 1_000_000_000, help: "You can type 80L or 1.5Cr." },
  need: { label: "Extra money needed each month", min: 5_000, max: 300_000, step: 1_000, start: 40_000, prefix: "₹", wide: true, help: "What you spend, less your pension and other income." },
  smaller: { label: "Price of the next home", min: 20, max: 95, step: 5, start: 60, unit: "% of this one" },
  cost: { label: "Stamp duty, brokerage and moving", min: 0, max: 20, step: 1, start: 10, unit: "% of the next home" },
  interest: { label: "Interest on the money left over", min: 3, max: 9, step: 0.25, start: 6.5, unit: "% a year", help: "Before tax. Check what your bank pays today." },
  rent: { label: "Rent for one part of the house", min: 2_000, max: 200_000, step: 1_000, start: 15_000, prefix: "₹", wide: true, help: "Each month." },
  empty: { label: "Months without a tenant", min: 0, max: 6, step: 1, start: 1, unit: "a year" },
  lend: { label: "Loan limit, with interest", min: 30, max: 80, step: 5, start: 60, unit: "% of the house" },
  lendmax: { label: "The most the bank will lend", min: 1_000_000, max: 30_000_000, step: 500_000, start: 10_000_000, prefix: "₹", wide: true, help: "Bank of Baroda’s limit is ₹1 crore, with interest." },
  loanrate: { label: "Loan interest", min: 7, max: 15, step: 0.25, start: 10.5, unit: "% a year", help: "Bank of Baroda listed 10.5% on 27 December 2026." },
  loanyears: { label: "Payments last for", min: 5, max: 20, step: 1, start: 15, unit: "years", help: "Ask the bank for its own term." },
  children: { label: "Children sharing the cost", min: 1, max: 4, step: 1, start: 2 },
};

function Way({ name, monthly, unit, need, parts = 1, children }: { name: string; monthly: number; unit: string; need: number; parts?: number; children: ReactNode }) {
  const share = parts > 1 ? 100 : covers(monthly, need);
  return (
    <li className="border-t border-white/15 py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-lg font-bold">{name}</h3>
        <p><span className="num text-2xl font-bold">₹{inr(Math.round(monthly))}</span> <span className="text-[15px] text-[#c9c3b5]">{unit}</span></p>
      </div>
      <div aria-hidden className="mt-3 flex h-2.5 gap-1 overflow-hidden rounded-r-[4px] bg-white/15">
        {Array.from({ length: parts }, (_, n) => <i key={n} className="h-full bg-white transition-[width] duration-300 ease-out" style={{ width: `${share / parts}%` }} />)}
      </div>
      <p className="mt-2 max-w-[62ch] text-[15px] text-[#ded9cd]">{children}</p>
    </li>
  );
}

/** What the sums take for granted, shown before any result. The figures follow what the reader types. */
function Assumptions({ t, items }: { t: HouseText; items: [string, string][] }) {
  return (
    <section aria-labelledby="assume" className="shell pb-8">
      <div className="rounded-xl border border-border bg-background p-6 sm:p-8">
        <h2 id="assume" className="text-2xl font-bold tracking-tight">{t.readFirst}</h2>
        <p className="mt-3 max-w-[70ch]"><strong>{t.learning}</strong> {t.guesses}</p>
        <dl className="mt-6 grid gap-x-12 border-t border-border sm:grid-cols-2">
          {items.map(([k, d]) => <div key={k} className="border-b border-border py-4"><dt className="font-semibold">{k}</dt><dd className="mt-1 text-muted-foreground">{d}</dd></div>)}
        </dl>
        <p className="mt-6 max-w-[70ch]"><strong>{t.leaveOutTitle}</strong> {t.leaveOut}</p>
      </div>
    </section>
  );
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => <MoreFields title={title}>{children}</MoreFields>;

/** One set of sums in two languages. Both share what the reader typed, so switching language keeps it. */
export function HouseIncome({ lang = "en" }: { lang?: Lang }) {
  const t = HOUSE_TEXT[lang];
  const { v, field: raw } = useCalc("calc-house-income", SPECS);
  const field = (k: keyof typeof SPECS) => { const f = raw(k); return { ...f, spec: { ...f.spec, ...t.specs[k] } }; };
  const short = (n: number) => (lang === "hi" ? shortINR(n).replace(" Cr", " करोड़").replace(" L", " लाख") : shortINR(n));
  const r = houseIncome({
    house: v.house, need: v.need, smallerPct: v.smaller, costPct: v.cost, interestPct: v.interest, rent: v.rent, emptyMonths: v.empty,
    lendPct: v.lend, lendMax: v.lendmax, loanPct: v.loanrate, loanYears: v.loanyears, children: v.children,
  });
  const part = (monthly: number, taxed = false) => t.covers(covers(monthly, v.need), taxed);
  return (
    <>
      <Assumptions t={t} items={[
        [t.aMove, t.aMoveText(v.smaller, v.cost, v.interest)],
        [t.aRent, t.aRentText(inr(v.rent), t.empty(v.empty))],
        [t.aReverse, t.aReverseText(v.lend, short(v.lendmax), v.loanrate, v.loanyears)],
        [t.aFamily, t.aFamilyText(v.children)],
      ]} />
      <div className="shell grid gap-6 pb-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-8">
        <form onSubmit={(e) => e.preventDefault()} aria-label={t.form} className="min-w-0 space-y-5 rounded-xl border border-border bg-background p-6 sm:p-8">
          <Field {...field("house")} />
          <Field {...field("need")} />
          <Group title={t.gMove}><Field {...field("smaller")} /><Field {...field("cost")} /><Field {...field("interest")} /></Group>
          <Group title={t.gRent}><Field {...field("rent")} /><Field {...field("empty")} /></Group>
          <Group title={t.gReverse}><Field {...field("lend")} /><Field {...field("lendmax")} /><Field {...field("loanrate")} /><Field {...field("loanyears")} /></Group>
          <Group title={t.gFamily}><Choice label={field("children").spec.label} value={v.children} options={[1, 2, 3, 4].map((n) => ({ value: n, label: String(n) }))} onChange={field("children").onChange} /></Group>
          <p className="border-t border-border pt-5 text-[14px] text-muted-foreground">{t.stays}</p>
        </form>
        <section aria-labelledby="ways" className="on-ink min-w-0 rounded-xl bg-foreground p-6 text-white sm:p-8">
          <h2 id="ways" className="text-lg leading-snug text-[#c9c3b5]">{t.need[0]} <strong className="num text-white">₹{inr(v.need)}</strong> {t.need[1]}</h2>
          <ul className="mt-6">
            <Way name={t.wMove} monthly={r.move.monthly} unit={t.month} need={v.need}>
              {r.move.freed > 0 ? `${t.wMoveText(short(r.move.nextHome), short(r.move.freed))} ${part(r.move.monthly, true)}` : t.wMoveNone}
            </Way>
            <Way name={t.wRent} monthly={r.rent.monthly} unit={t.month} need={v.need}>{t.wRentText(t.empty(v.empty))} {part(r.rent.monthly, true)}</Way>
            <Way name={t.wReverse} monthly={r.reverse.monthly} unit={t.wReverseUnit(v.loanyears)} need={v.need}>
              {t.wReverseText(short(r.reverse.owed))} {r.reverse.capped && `${t.wCapped} `}{part(r.reverse.monthly)}
            </Way>
            <Way name={t.wFamily} monthly={r.family.each} unit={v.children === 1 ? t.month : t.each} need={v.need} parts={v.children}>{t.wFamilyText(v.children)} {t.untouched}</Way>
          </ul>
          <Note>{t.rough}</Note>
        </section>
      </div>
      <Band title={t.costTitle} text={<><p>{t.cost1}</p><p>{t.cost2}</p></>}>
        <div className="space-y-7">
          <Bar label={t.paid} note={t.over(v.loanyears)} value={`₹${short(r.reverse.received)}`} share={(r.reverse.received / r.reverse.owed) * 100} strong />
          <Bar label={t.added} value={`₹${short(r.reverse.interest)}`} share={(r.reverse.interest / r.reverse.owed) * 100} />
          <Bar label={t.owed} note={t.by} value={`₹${short(r.reverse.owed)}`} share={100} under={t.owedNote} />
        </div>
      </Band>
    </>
  );
}
