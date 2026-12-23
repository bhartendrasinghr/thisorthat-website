"use client";

import { shortINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Band, Bar, BIG, Choice, Count, Field, Note, useCalc, Verdict, Workbench } from "./kit";

/** Total gain on the money put in, %, across every start month from June 1996 to June 2026. */
const PAST: Record<number, { lost: number; worst: number; avg: number; best: number }> = {
  1: { lost: 38, worst: -36, avg: 6, best: 54 },
  3: { lost: 19, worst: -32, avg: 21, best: 103 },
  5: { lost: 12, worst: -25, avg: 38, best: 207 },
  7: { lost: 9, worst: -23, avg: 58, best: 288 },
  10: { lost: 6, worst: -17, avg: 100, best: 328 },
};
const LENGTHS = [1, 3, 5, 7, 10];
const SPECS = {
  "in-sip": { label: "You invest every month", min: 1_000, max: 200_000, step: 1_000, start: 10_000, prefix: "₹", wide: true, typedMax: 10_000_000, help: "You can type 10k or 25k." },
  years: { label: "Years", min: 1, max: 10, step: 1, start: 10 },
};
const yrs = (n: number) => `${n} ${n === 1 ? "year" : "years"}`;
const sign = (n: number) => `${n < 0 ? "−" : "+"}${Math.abs(n)}%`;

export function SipRealityCalculator() {
  const calc = useCalc("calc-sip-reality", SPECS);
  const { v, set, field } = calc;
  const years = LENGTHS.reduce((a, b) => (Math.abs(b - v.years) < Math.abs(a - v.years) ? b : a));
  const d = PAST[years];
  const paid = v["in-sip"] * 12 * years;
  const end = (pct: number) => paid * (1 + pct / 100);
  const runs = [
    { name: "Worst", pct: d.worst, color: "bg-white/45" },
    { name: "Average", pct: d.avg, color: "bg-white" },
    { name: "Best", pct: d.best, color: "bg-marigold" },
  ];
  const most = end(d.best);
  return (
    <>
      <Workbench calc={calc} formLabel="Your SIP" label={`${yrs(years)} of a Sensex SIP ended below what was put in`} short={`${d.lost}% of times`} answer={<Count value={d.lost} suffix="% of the time" className={cn(BIG, "text-[clamp(38px,5.6vw,68px)]")} />}
        fields={<>
          <Field {...field("in-sip")} />
          <Choice label="For how many years?" value={years} onChange={(n) => set("years", n)} options={LENGTHS.map((n) => ({ value: n, label: String(n) }))} />
          <p className="text-[15px] text-muted-foreground">These are past results for a monthly SIP in the BSE Sensex, tried from every start month between June 1996 and June 2026. They are a record, not a forecast.</p>
        </>}>
        <Verdict id={String(years)} title={`The other ${100 - d.lost}% ended ahead`}>You would have put in ₹{shortINR(paid)} over {yrs(years)}. Depending only on the month you started, here is what it became.</Verdict>
        <ul className="mt-7 space-y-6">
          {runs.map((r) => (
            <li key={r.name}>
              <div className="flex items-baseline justify-between gap-4"><span className="text-lg text-[#ded9cd]">{r.name}</span><span className="num text-2xl font-bold">₹{shortINR(end(r.pct))} <span className="text-[15px] font-normal text-[#c9c3b5]">{sign(r.pct)}</span></span></div>
              <div className="relative mt-2 h-4 rounded-r-[4px] bg-white/10" aria-hidden>
                <span className={cn("absolute inset-y-0 left-0 rounded-r-[4px] transition-[width] duration-300 ease-out", r.color)} style={{ width: `${(end(r.pct) / most) * 100}%` }} />
                <span className="absolute -inset-y-1.5 w-0.5 bg-[#8fb0e3]" style={{ left: `${(paid / most) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-5 flex items-center gap-2 text-[15px] text-[#c9c3b5]"><i aria-hidden className="h-4 w-0.5 bg-[#8fb0e3]" />What you put in, ₹{shortINR(paid)}</p>
        <Note>Percentages are the total gain on the money put in, not a yearly return. An index leaves out fund costs and tax. Past results do not promise future ones.</Note>
      </Workbench>
      <Band title="Longer SIPs ended in a loss less often"
        text={<>
          <p>Same index, same monthly amount. Of the one-year runs, {PAST[1].lost}% ended below what was put in. Of the ten-year runs, {PAST[10].lost}% did.</p>
          <p>Less often is not never. The worst ten-year run still ended {Math.abs(PAST[10].worst)}% down. That is why money with a fixed date needs more thought than a smooth line on a calculator.</p>
          <p className="text-[15px]">Source: compiled by Vijai Mantri Financial Services from BSE Sensex data, June 1996 to June 2026.</p>
        </>}>
        <p className="mb-6 font-semibold">Share of start months that ended in a loss</p>
        <div className="space-y-6">{LENGTHS.map((n) => <Bar key={n} label={yrs(n)} value={`${PAST[n].lost}%`} share={(PAST[n].lost / 40) * 100} strong={n === years} />)}</div>
      </Band>
    </>
  );
}
