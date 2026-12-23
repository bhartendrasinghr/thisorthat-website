"use client";

import { Check, Minus } from "lucide-react";
import { shortINR } from "@/lib/format";
import { home } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { Band, BIG, Field, Figures, GOLD, Note, Rupees, useCalc, Verdict, WHITE, Workbench } from "./kit";

const SPECS = {
  "in-income": { label: "Your yearly take-home", min: 300_000, max: 30_000_000, step: 50_000, start: 1_200_000, prefix: "₹", wide: true, typedMax: 1_000_000_000, help: "You can type 12L or 1.5Cr." },
  "in-mult": { label: "Home price, in years of income", min: 2, max: 6, step: 0.1, start: 3, unit: "times" },
  "in-down": { label: "Down payment", min: 10, max: 60, step: 5, start: 40, unit: "%" },
  "in-tenure": { label: "Loan length", min: 10, max: 30, step: 1, start: 20, unit: "years" },
  "in-rate": { label: "Interest rate", min: 6, max: 12, step: 0.05, start: 8.5, unit: "% a year", help: "Home loan rates usually float, so yours can change." },
  "in-save": { label: "You can save every month", min: 0, max: 300_000, step: 1_000, start: 30_000, prefix: "₹", wide: true, help: "To see how long the down payment takes." },
};
const howLong = (months: number) => {
  const all = Math.ceil(months);
  const y = Math.floor(all / 12);
  const m = all % 12;
  return [y && `${y} ${y === 1 ? "year" : "years"}`, m && `${m} ${m === 1 ? "month" : "months"}`].filter(Boolean).join(" and ") || "no time";
};

export function DreamHomeCalculator() {
  const calc = useCalc("calc-dreamhome", SPECS);
  const { v, field } = calc;
  const down = v["in-down"];
  const years = v["in-tenure"];
  const p = home({ income: v["in-income"], multiple: v["in-mult"], downPct: down, years, ratePct: v["in-rate"] });
  const share = Math.round(p.share);
  const verdict = p.share <= 30 ? { id: "ok", title: "Room to breathe", text: `The EMI takes ${share}% of your take-home, inside the 30% line. What is left has to cover everything else you want from life.` }
    : p.share <= 40 ? { id: "tight", title: "A stretch", text: `The EMI takes ${share}% of your take-home, past the 30% line. You would feel it every month for ${years} years.` }
    : { id: "heavy", title: "Heavy, as it stands", text: `The EMI takes ${share}% of your take-home. This isn't a no, it's a not-like-this. A smaller price, a larger down payment or more time each brings it down.` };
  const rules = [
    { rule: "Price up to 3 times your yearly income", yours: `${v["in-mult"].toFixed(1).replace(/\.0$/, "")} times`, ok: v["in-mult"] <= 3.001 },
    { rule: "Loan of 20 years or less", yours: `${years} years`, ok: years <= 20 },
    { rule: "EMI within 30% of take-home", yours: `${share}%`, ok: p.share <= 30 },
    { rule: "40% paid up front", yours: `${down}%`, ok: down >= 40 },
  ];
  return (
    <>
      <Workbench calc={calc} formLabel="Your home"
        fields={(Object.keys(SPECS) as (keyof typeof SPECS)[]).map((k) => <Field key={k} {...field(k)} />)}
        label="The home this points to" short={<>₹{shortINR(p.budget)}</>} answer={<Rupees value={p.budget} className={BIG} />}>
        <div className="mt-7 flex h-4 gap-0.5" role="img" aria-label={`${down}% down payment, ${100 - down}% home loan`}>
          <span className="rounded-l-[4px] bg-marigold transition-[width] duration-300 ease-out" style={{ width: `${down}%` }} />
          <span className="flex-1 rounded-r-[4px] bg-white" />
        </div>
        <Figures items={[{ label: "Down payment", value: `₹${shortINR(p.down)}`, line: GOLD }, { label: "Home loan", value: `₹${shortINR(p.loan)}`, line: WHITE }]} />

        <div className="mt-8 border-t border-white/15 pt-6">
          <div className="flex items-baseline justify-between gap-4"><span className="text-lg text-[#c9c3b5]">EMI, every month</span><Rupees value={p.emi} className="num text-3xl font-bold" /></div>
          <div className="relative mt-4 h-4 rounded-[4px] bg-white/15" role="img" aria-label={`The EMI is ${share}% of take-home. The line is at 30%.`}>
            <span className="absolute inset-y-0 left-0 rounded-[4px] bg-marigold transition-[width] duration-300 ease-out" style={{ width: `${Math.min(100, p.share)}%` }} />
            <span className="absolute -inset-y-1.5 left-[30%] w-0.5 bg-white" />
          </div>
          <div className="num relative mt-3 h-5 text-[14px] text-[#c9c3b5]" aria-hidden><span className="absolute left-0">0</span><span className="absolute left-[30%] -translate-x-1/2">30% line</span><span className="absolute right-0">All your pay</span></div>
        </div>
        <Verdict id={verdict.id} title={verdict.title}>{verdict.text}</Verdict>
        <Note>Interest over the full loan: ₹{shortINR(p.interest)}, at a steady {v["in-rate"]}%. Stamp duty, registration, GST and upkeep are extra.</Note>
      </Workbench>
      <Band title="The down payment is the real climb"
        text={<><p>{v["in-save"] > 0
          ? <>Saving ₹{shortINR(v["in-save"])} a month, the ₹{shortINR(p.down)} takes about <strong className="text-foreground">{howLong(p.down / v["in-save"])}</strong>, before the first EMI. That leaves out any interest the savings earn, and any rise in the price.</>
          : <>Set what you can save each month to see how long the ₹{shortINR(p.down)} takes.</>}</p>
          <p>The 3/20/30/40 rule shown here is a rule of thumb, not a law. City prices, a steady job and your other goals all matter too. Its use is in showing which part is under strain.</p></>}>
        <ul className="border-t border-border">
          {rules.map((r) => (
            <li key={r.rule} className="grid min-h-[72px] grid-cols-[28px_1fr_auto] items-center gap-3 border-b border-border py-3">
              <span className={cn("grid size-7 place-items-center rounded-full", r.ok ? "bg-primary text-white" : "bg-foreground/10 text-foreground")}>{r.ok ? <Check aria-hidden className="size-4" /> : <Minus aria-hidden className="size-4" />}</span>
              <span>{r.rule}<span className="block text-[15px] text-muted-foreground">{r.ok ? "Within the rule" : "Past the rule"}</span></span>
              <strong className="num text-xl whitespace-nowrap">{r.yours}</strong>
            </li>
          ))}
        </ul>
      </Band>
    </>
  );
}
