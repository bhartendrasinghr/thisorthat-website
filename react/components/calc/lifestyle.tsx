"use client";

import { inr, shortINR } from "@/lib/format";
import { lifestyle } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { Band, Bar, BIG, Count, Field, Figures, MoreFields, Note, useCalc, Verdict, Workbench } from "./kit";

const money = { min: 10_000, max: 2_000_000, step: 2_000, prefix: "₹", wide: true };
const SPECS = {
  "in-span": { label: "Compare with", min: 1, max: 20, step: 1, start: 5, unit: "years ago" },
  "in-inc-then": { ...money, label: "Monthly income then", start: 60_000 },
  "in-exp-then": { ...money, label: "Monthly spending then", min: 5_000, step: 1_000, start: 40_000 },
  "in-inc-now": { ...money, label: "Monthly income now", start: 120_000 },
  "in-exp-now": { ...money, label: "Monthly spending now", min: 5_000, step: 1_000, start: 90_000 },
  "in-ret": { label: "Return you assume", min: 5, max: 15, step: 0.5, start: 11, unit: "% a year", help: "Used only for what the difference could have grown to. An assumption, not a promise." },
};

export function LifestyleCalculator() {
  const calc = useCalc("calc-lifestyle", SPECS);
  const { v, field } = calc;
  const years = v["in-span"];
  const p = lifestyle({ years, incomeThen: v["in-inc-then"], spendThen: v["in-exp-then"], incomeNow: v["in-inc-now"], spendNow: v["in-exp-now"], ret: v["in-ret"] / 100 });
  const kept = 100 - Math.round(p.leak);
  const up = p.raise > 0;
  const verdict = !up ? { id: "flat", title: "No raise to measure yet", text: "This one compares a higher income with an earlier one. Come back when the income line has moved." }
    : p.leak >= 90 ? { id: "all", title: "Nearly all of it went to spending", text: "This happens to almost everyone, and it says nothing bad about you. Rent, school and life rise to meet the pay. The next raise is a fresh chance." }
    : p.leak >= 60 ? { id: "most", title: "Most of it went to spending", text: "Some of this is simply life getting dearer. The rest settled in quietly, which is how it usually goes." }
    : p.leak >= 30 ? { id: "some", title: "You kept a good share", text: "Life got a little nicer, and a good part of the raise still stayed with you." }
    : { id: "held", title: "You kept most of it", text: "That is hard to do while income is rising. Whatever you are doing, it is working." };

  return (
    <>
      <Workbench calc={calc} formLabel="Then and now"
        fields={<>
          {(["in-span", "in-inc-then", "in-exp-then", "in-inc-now", "in-exp-now"] as const).map((k) => <Field key={k} {...field(k)} />)}
          <MoreFields title="Return">{<Field {...field("in-ret")} />}</MoreFields>
        </>}
        label="Of every extra ₹100 you now earn, you keep" short={up ? `₹${kept}` : "-"}
        answer={up ? <p className={BIG}>₹<Count value={kept} /></p> : <p className={BIG}>-</p>}>
        {up && <Figures items={[
          { label: "Income is up", value: `₹${shortINR(p.raise)}` },
          { label: p.extraSpend < 0 ? "Spending is down" : "Spending is up", value: `₹${shortINR(Math.abs(p.extraSpend))}` },
        ]} />}
        <Verdict id={verdict.id} title={verdict.title}>{verdict.text}</Verdict>
        {up && <>
          <div className="mt-6 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1 sm:gap-1.5" role="img" aria-label={`One hundred squares, one for each extra rupee. ${kept} kept, ${100 - kept} spent.`}>
            {Array.from({ length: 100 }, (_, i) => (
              <span key={i} className={cn("aspect-square rounded-[3px] transition-colors duration-300", i < kept ? "bg-marigold" : "bg-white/20")} style={{ transitionDelay: `${i * 3}ms` }} />
            ))}
          </div>
          <p className="mt-4 flex flex-wrap gap-x-8 gap-y-1 text-[15px]">
            <span className="flex items-center gap-2"><i aria-hidden className="size-3 rounded-[3px] bg-marigold" />Kept, ₹{kept}</span>
            <span className="flex items-center gap-2"><i aria-hidden className="size-3 rounded-[3px] bg-white/20" />Spent, ₹{100 - kept}</span>
          </p>
          <Note>Each square is one rupee of every extra ₹100 a month.</Note>
        </>}
      </Workbench>
      {up && (
        <Band title="The share you keep, then and now"
          text={<>
            {p.extraMonthly > 0 ? <p>Had you kept the same share as {years} {years === 1 ? "year" : "years"} ago, you would be setting aside ₹{shortINR(p.extraMonthly)} more every month. Built up slowly over that time at {v["in-ret"]}% a year, it could have come to about <strong className="text-foreground">₹{shortINR(p.couldBe)}</strong>. That is not a scolding. The same sum works forward from today.</p>
              : <p>You keep at least as large a share as you did {years} {years === 1 ? "year" : "years"} ago, on a higher income. Most people drift the other way.</p>}
            <p>One idea many people use: set aside part of a raise in the month it arrives, before life grows to fit it.</p>
          </>}>
          <div className="space-y-7">
            <Bar label={`${years} ${years === 1 ? "year" : "years"} ago`} value={`${p.rateThen.toFixed(1)}%`} share={p.rateThen} under={`₹${inr(p.keptThen)} kept of ₹${inr(v["in-inc-then"])} a month`} />
            <Bar strong label="Now" value={`${p.rateNow.toFixed(1)}%`} share={p.rateNow} under={`₹${inr(p.keptNow)} kept of ₹${inr(v["in-inc-now"])} a month`} />
          </div>
        </Band>
      )}
    </>
  );
}
