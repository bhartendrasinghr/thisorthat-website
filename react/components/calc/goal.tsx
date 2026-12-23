"use client";

import { useMemo } from "react";
import { inr, shortINR } from "@/lib/format";
import { goalPath, goalSip } from "@/lib/plans";
import { Band, Bar, BIG, Field, Figures, GOLD, MoneyChart, MoreFields, Note, Rupees, useCalc, Verdict, WHITE, Workbench } from "./kit";

const SPECS = {
  "in-goal": { label: "What it costs today", min: 100_000, max: 50_000_000, step: 100_000, start: 5_000_000, prefix: "₹", wide: true, help: "You can type 50L or 2Cr. We add the inflation." },
  "in-years": { label: "Years until you need it", min: 1, max: 40, step: 1, start: 10, unit: "years" },
  "in-corpus": { label: "Already saved for it", min: 0, max: 20_000_000, step: 50_000, start: 0, prefix: "₹", wide: true },
  "in-income": { label: "Your monthly take-home", min: 20_000, max: 1_000_000, step: 5_000, start: 100_000, prefix: "₹", wide: true, help: "Only used to see whether the answer fits your life. It stays in your browser." },
  "in-ret": { label: "Return you assume", min: 5, max: 15, step: 0.5, start: 10, unit: "% a year", help: "An assumption, not a promise." },
  "in-inf": { label: "Price rise for this goal", min: 3, max: 10, step: 0.5, start: 6, unit: "% a year" },
};

export function GoalCalculator() {
  const calc = useCalc("calc-goal", SPECS);
  const { v, field } = calc;
  const [goal, years, saved, ret, inf] = [v["in-goal"], v["in-years"], v["in-corpus"], v["in-ret"] / 100, v["in-inf"] / 100];
  const p = goalSip(goal, years, saved, ret, inf);
  const path = useMemo(() => goalPath(goal, years, saved, ret, inf), [goal, years, saved, ret, inf]);
  const share = (p.sip / v["in-income"]) * 100;
  const pct = Math.round(share);
  const ways = [
    { label: "Your plan", note: `₹${shortINR(goal)} in ${years} ${years === 1 ? "year" : "years"}`, sip: p.sip },
    { label: "Give it 5 more years", note: `${years + 5} years`, sip: goalSip(goal, years + 5, saved, ret, inf).sip },
    { label: "Make it a quarter smaller", note: `₹${shortINR(goal * 0.75)}`, sip: goalSip(goal * 0.75, years, saved, ret, inf).sip },
    { label: "Do both", note: `₹${shortINR(goal * 0.75)} in ${years + 5} years`, sip: goalSip(goal * 0.75, years + 5, saved, ret, inf).sip },
  ];
  const verdict = p.sip <= 0
    ? { id: "there", title: "You are already there", text: `What you have saved could grow to ₹${shortINR(p.savedThen)}, which is ₹${shortINR(p.savedThen - p.cost)} more than the goal would cost.` }
    : share > 70 ? { id: "far", title: "A stretch too far, for now", text: `That is ${pct}% of your take-home for one goal. This isn't a no, it's a not-like-this. A little more time or a slightly smaller goal changes it quickly.` }
    : share > 40 ? { id: "stretch", title: "A real stretch, but doable", text: `That is ${pct}% of your take-home, so you will feel it. Worth asking how much this goal matters to you.` }
    : { id: "fits", title: "This fits", text: `That is ${pct < 1 ? "under 1" : pct}% of your take-home. The sum works. Starting is the only hard part.` };

  return (
    <>
      <Workbench calc={calc} formLabel="Your goal"
        fields={<>
          {(["in-goal", "in-years", "in-corpus", "in-income"] as const).map((k) => <Field key={k} {...field(k)} />)}
          <MoreFields title="Return and inflation">{(["in-ret", "in-inf"] as const).map((k) => <Field key={k} {...field(k)} />)}</MoreFields>
        </>}
        label="To reach it, every month" short={<>₹{shortINR(p.sip)}</>} answer={<Rupees value={p.sip} className={BIG} />}>
        <Figures items={[
          { label: "What you would have", value: `₹${shortINR(Math.max(p.cost, p.savedThen))}`, line: GOLD },
          { label: "What it will cost then", value: `₹${shortINR(p.cost)}`, line: WHITE },
        ]} />
        <Verdict id={verdict.id} title={verdict.title}>{verdict.text}</Verdict>
        <MoneyChart rows={path.map(({ year, have, cost }) => ({ x: year, have, cost }))} tick={(x) => (x === 0 ? "Today" : `Year ${x}`)}
          lines={[{ key: "have", name: "You have", color: GOLD, fill: 0.42 }, { key: "cost", name: "Goal costs", color: WHITE }]}
          summary={`Chart over ${years} years. The goal's cost rises from ₹${shortINR(goal)} to ₹${shortINR(p.cost)}, and your savings grow to meet it.`} />
        <Note>An illustration at {v["in-ret"]}% a year, with the price rising {v["in-inf"]}% a year. These are assumptions, not promises.</Note>
      </Workbench>
      {p.sip > 0 && (
        <Band title="Three ways to make it lighter"
          text={<><p>The price moves while you save. ₹{shortINR(goal)} today becomes ₹{shortINR(p.cost)} in {years} {years === 1 ? "year" : "years"} at {v["in-inf"]}% a year, so we aim for the later price.</p>
            <p>If the monthly amount is too much, the goal may only want more time. Here is what each change does.</p></>}>
          <div className="space-y-7">
            {ways.map((w, i) => (
              <Bar key={w.label} strong={i === 0} label={w.label} note={w.note} value={`₹${shortINR(w.sip)}`} share={(w.sip / p.sip) * 100}
                under={i > 0 ? `₹${inr(Math.round(p.sip - w.sip))} less every month` : undefined} />
            ))}
          </div>
        </Band>
      )}
    </>
  );
}
