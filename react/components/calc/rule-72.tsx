"use client";

import { shortINR } from "@/lib/format";
import { yearsToDouble } from "@/lib/plans-more";
import { cn } from "@/lib/utils";
import { Band, Bar, BIG, Count, Field, Figures, GOLD, MoneyChart, Note, useCalc, Verdict, Workbench } from "./kit";

const SPECS = {
  "rate-slider": { label: "Yearly rate", min: 1, max: 30, step: 0.5, start: 8, unit: "%" },
  amount: { label: "Starting amount", min: 1_000, max: 10_000_000, step: 1_000, start: 100_000, prefix: "₹", wide: true, typedMax: 10_000_000_000, help: "You can type 1L or 5Cr." },
};
const RATES = [4, 6, 8, 10, 12, 15, 18];
const one = (n: number) => Number(n.toFixed(1));

export function Rule72Calculator() {
  const calc = useCalc("calc-rule72", SPECS);
  const { v, set, field } = calc;
  const rate = v["rate-slider"];
  const amount = v.amount;
  const quick = 72 / rate;
  const exact = yearsToDouble(rate);
  const times = Math.floor(30 / exact + 1e-9);
  const verdict = rate < 6 ? { id: "slow", title: "Prices may be moving faster", text: `If prices rise 6% a year, money growing at ${rate}% buys a little less each year. That can be fine for money you need soon.` }
    : rate <= 15 ? { id: "mid", title: times === 1 ? "One doubling in 30 years" : `${times} doublings in 30 years`, text: `Each one works on everything before it, so ${times} of them turn ₹1 into about ₹${2 ** times}. A higher rate usually comes with bigger falls on the way.` }
    : { id: "high", title: "Worth asking how", text: `${rate}% a year, every year, is very hard to keep up. If someone is promising it, ask what could go wrong and check that they are registered with SEBI.` };
  return (
    <>
      <Workbench calc={calc} formLabel="A rate and an amount" label={`At ${rate}% a year, money doubles in about`} short={`${one(quick)} years`}
        answer={<Count value={one(quick)} suffix=" years" className={BIG} />}
        fields={<>
          <Field {...field("rate-slider")} />
          <Field {...field("amount")} />
          <p className="num rounded-lg bg-muted px-5 py-4 text-lg">72 ÷ {rate} = <strong>{one(quick)} years</strong><span className="mt-1 block text-[15px] text-muted-foreground">The exact answer is {one(exact)} years. The shortcut is close enough to do in your head.</span></p>
        </>}>
        <Figures items={[{ label: "After 10 years", value: `₹${shortINR(amount * (1 + rate / 100) ** 10)}` }, { label: "After 20 years", value: `₹${shortINR(amount * (1 + rate / 100) ** 20)}` }, { label: "After 30 years", value: `₹${shortINR(amount * (1 + rate / 100) ** 30)}` }]} />
        <Verdict id={verdict.id} title={verdict.title}>{verdict.text}</Verdict>
        <MoneyChart rows={Array.from({ length: 31 }, (_, x) => ({ x, money: amount * (1 + rate / 100) ** x }))} lines={[{ key: "money", name: "Worth", color: GOLD, fill: 0.35 }]} tick={(x) => (x === 0 ? "Today" : `Year ${x}`)}
          summary={`₹${shortINR(amount)} at ${rate}% a year becomes ₹${shortINR(amount * (1 + rate / 100) ** 30)} in 30 years.`} />
        <Note>At the same rate every year, before tax. An assumption, not a promise.</Note>
      </Workbench>
      <Band title="It works on debt too"
        text={<>
          <p>A loan at 18% with nothing paid back doubles what you owe in about 4 years. A credit card at 36% does it in about 2.</p>
          <p>It works on prices as well. At 6% inflation, what costs ₹100 today costs about ₹200 in 12 years.</p>
        </>}>
        <p className="mb-4 font-semibold">Years to double. Pick a rate to try it.</p>
        <div className="space-y-2">
          {RATES.map((r) => (
            <button key={r} type="button" aria-pressed={r === rate} onClick={() => set("rate-slider", r)} className={cn("block w-full rounded-lg px-3 py-2.5 text-left hover:bg-background", r === rate && "bg-background")}>
              <Bar label={`${r}%`} value={`${one(72 / r)} years`} share={(4 / r) * 100} strong={r === rate} />
            </button>
          ))}
        </div>
      </Band>
    </>
  );
}
