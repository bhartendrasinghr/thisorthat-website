"use client";

import { useMemo, useState } from "react";
import { Field, Figures, GOLD, MoneyChart, Rupees, WHITE } from "@/components/calc/kit";
import { inr, shortINR } from "@/lib/format";
import { sipCorpus } from "@/lib/sip";

const SPECS = {
  monthly: { label: "Every month", min: 500, max: 100_000, step: 500, start: 5_000, prefix: "₹" },
  years: { label: "For", min: 1, max: 30, step: 1, start: 10, unit: "years" },
  rate: { label: "If it grew by", min: 4, max: 12, step: 1, start: 10, unit: "% a year", help: "Your assumption, not a promise. Real returns go up and down." },
};

export function QuickSip() {
  const [v, setV] = useState({ monthly: 5_000, years: 10, rate: 10 });
  const rows = useMemo(() => Array.from({ length: v.years + 1 }, (_, x) => ({ x, worth: sipCorpus(v.monthly, x, v.rate / 100, 0), paid: v.monthly * 12 * x })), [v]);
  const end = rows[rows.length - 1];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
      <form onSubmit={(e) => e.preventDefault()} aria-label="A monthly SIP" className="order-2 min-w-0 rounded-xl border border-border bg-background p-6 sm:p-8 lg:order-1">
        <h3 className="text-2xl leading-tight font-bold tracking-tight">What could a monthly SIP grow to?</h3>
        <div className="mt-6 space-y-5">{(["monthly", "years", "rate"] as const).map((k) => <Field key={k} spec={SPECS[k]} value={v[k]} onChange={(n) => setV((old) => ({ ...old, [k]: n }))} />)}</div>
        <a href="calc-sip-reality.html" className="mt-3 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">See what a Sensex SIP really did</a>
      </form>
      <div className="on-blue order-1 min-w-0 rounded-xl bg-primary p-6 text-white sm:p-8 lg:order-2 [&_dt]:text-[#dbe6fa]">
        <p className="text-lg text-[#dbe6fa]">After {v.years} {v.years === 1 ? "year" : "years"}</p>
        <Rupees value={end.worth} className="num mt-1 text-[clamp(48px,7vw,80px)] leading-none font-bold tracking-[-0.04em]" />
        <Figures items={[{ label: "You put in", value: `₹${shortINR(end.paid)}`, line: WHITE }, { label: "Growth adds", value: `₹${shortINR(Math.max(0, end.worth - end.paid))}`, line: GOLD }]} />
        <MoneyChart rows={rows} tick={(x) => (x === 0 ? "Today" : `Year ${x}`)} lines={[{ key: "worth", name: "Worth", color: GOLD, fill: 0.5 }, { key: "paid", name: "Put in", color: WHITE }]}
          summary={`₹${inr(v.monthly)} a month for ${v.years} years at ${v.rate}% a year becomes ₹${shortINR(end.worth)}. You put in ₹${shortINR(end.paid)}.`} />
      </div>
    </div>
  );
}
