"use client";

import { useMemo } from "react";
import { Switch } from "@/components/ui/switch";
import { inr, shortINR } from "@/lib/format";
import { drawdown, mostThatLasts } from "@/lib/plans";
import { Band, Bar, BIG, Count, Field, Figures, GOLD, MoneyChart, MoreFields, Note, useCalc, Verdict, Workbench, YearTable } from "./kit";

const SPECS = {
  "in-corpus": { label: "The money you start with", min: 500_000, max: 200_000_000, step: 500_000, start: 10_000_000, prefix: "₹", wide: true, help: "You can type 1Cr or 75L." },
  "in-wd": { label: "You take out every month", min: 5_000, max: 1_000_000, step: 2_500, start: 50_000, prefix: "₹", wide: true },
  "in-years": { label: "It should last", min: 5, max: 50, step: 1, start: 30, unit: "years" },
  "in-stepup": { label: "Raise it with inflation", min: 0, max: 1, step: 1, start: 1 },
  "in-ret": { label: "Return you assume", min: 5, max: 15, step: 0.5, start: 10, unit: "% a year", help: "An assumption, not a promise." },
  "in-inf": { label: "Inflation", min: 3, max: 10, step: 0.5, start: 6, unit: "% a year" },
};

export function SwpCalculator() {
  const calc = useCalc("calc-swp", SPECS);
  const { v, field, set } = calc;
  const [corpus, monthly, target] = [v["in-corpus"], v["in-wd"], v["in-years"]];
  const stepUp = v["in-stepup"] === 1;
  const input = useMemo(() => ({ corpus, monthly, stepUp, ret: v["in-ret"] / 100, inflation: v["in-inf"] / 100 }), [corpus, monthly, stepUp, v]);
  const d = useMemo(() => drawdown(input, target), [input, target]);
  const most = useMemo(() => mostThatLasts(input, target), [input, target]);
  const left = d.years[d.years.length - 1].end;
  const lasted = Math.floor(d.lasted);
  const rate = ((monthly * 12) / corpus) * 100;
  const rows = [{ x: 0, left: corpus }, ...d.years.map((y) => ({ x: y.year, left: y.end }))];
  const verdict = d.empty
    ? { id: "short", title: `${target - lasted} ${target - lasted === 1 ? "year" : "years"} short`, text: `This doesn't fit yet. Here's what would change it: on these assumptions, about ₹${shortINR(most)} a month would last the full ${target} years.` }
    : left > corpus ? { id: "grows", title: "It grows, even as you spend", text: `After ${target} years, ₹${shortINR(left)} would be left, more than you started with. That is on a smooth ${v["in-ret"]}% every year, which real markets never give.` }
    : { id: "lasts", title: "It lasts", text: `After ${target} years, ₹${shortINR(left)} would be left. A few poor years early on could change that, so some spare room helps.` };

  return (
    <>
      <Workbench calc={calc} formLabel="Your withdrawals"
        fields={<>
          {(["in-corpus", "in-wd", "in-years"] as const).map((k) => <Field key={k} {...field(k)} />)}
          <div className="flex min-h-11 items-center justify-between gap-4">
            <label htmlFor="step-up"><span className="font-semibold">Raise it with inflation</span><span className="block text-[14px] text-muted-foreground">So it buys the same life each year.</span></label>
            <Switch id="step-up" checked={stepUp} onCheckedChange={(on) => set("in-stepup", on ? 1 : 0)} />
          </div>
          <MoreFields title="Return and inflation">{(["in-ret", "in-inf"] as const).map((k) => <Field key={k} {...field(k)} />)}</MoreFields>
        </>}
        label="Your money lasts" short={d.empty ? `${lasted} years` : `${target}+ years`}
        answer={<Count value={d.empty ? lasted : target} suffix={d.empty ? (lasted === 1 ? " year" : " years") : "+ years"} className={BIG} />}>
        <Figures items={[
          { label: `Most that lasts ${target} years`, value: `₹${shortINR(most)} a month` },
          { label: "You take in the first year", value: `${rate.toFixed(1)}% of it` },
        ]} />
        <Verdict id={verdict.id} title={verdict.title}>{verdict.text}</Verdict>
        <MoneyChart rows={rows} tick={(x) => (x === 0 ? "Today" : `Year ${x}`)} lines={[{ key: "left", name: "Left", color: GOLD, fill: 0.42 }]}
          summary={d.empty ? `Chart. ₹${shortINR(corpus)} runs out after about ${lasted} years.` : `Chart. ₹${shortINR(corpus)} becomes ₹${shortINR(left)} after ${target} years of withdrawals.`} />
        <Note>An illustration at {v["in-ret"]}% a year{stepUp ? ` and ${v["in-inf"]}% inflation` : ""}. These are assumptions, not promises.</Note>
      </Workbench>
      <Band title="How the monthly amount decides everything"
        text={<><p>A systematic withdrawal is a salary you pay yourself. The amount you take comes out each month, and what remains stays invested.</p>
          <p>When returns are poor in the first few years, the same withdrawal eats more of the pot. This sum assumes a smooth return, so read it as a guide, not a guarantee.</p></>}>
        <div className="space-y-7">
          {[0.75, 1, 1.25].map((f) => {
            const m = Math.round((monthly * f) / 500) * 500;
            const e = drawdown({ ...input, monthly: m }, target);
            return <Bar key={f} strong={f === 1} label={`₹${inr(m)} a month`} note={f === 1 ? "your plan" : f < 1 ? "a quarter less" : "a quarter more"} value={e.empty ? `${Math.floor(e.lasted)} years` : `${target}+ years`} share={(e.lasted / target) * 100}
              under={e.empty ? undefined : `₹${shortINR(e.years[target - 1].end)} left after ${target} years`} />;
          })}
        </div>
      </Band>
      <YearTable title="See the working, year by year" head={["Year", "Taken out", "Growth", "Left at the end"]}
        intro="Each month's amount comes out first, and what is left grows for the month."
        rows={d.years.map((y) => [String(y.year), `₹${shortINR(y.withdrawn)}`, `₹${shortINR(Math.max(0, y.growth))}`, `₹${shortINR(y.end)}`])} />
    </>
  );
}
