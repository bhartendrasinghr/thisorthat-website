"use client";

import { useMemo } from "react";
import { shortINR } from "@/lib/format";
import { sipCorpus, totalPaidIn } from "@/lib/sip";
import { Band, Bar, BIG, Field, Figures, GOLD, MoneyChart, Note, Rupees, useCalc, WHITE, Workbench } from "./kit";

const SPECS = {
  "in-sip": { label: "Monthly SIP", min: 500, max: 200_000, step: 500, start: 10_000, prefix: "₹" },
  "in-age": { label: "Your age today", min: 1, max: 65, step: 1, start: 30, unit: "years" },
  "in-stop": { label: "Stop at age", min: 2, max: 80, step: 1, start: 60, unit: "years" },
  "in-ret": { label: "Return you assume", min: 4, max: 18, step: 0.5, start: 12, unit: "% a year", help: "An assumption, not a promise. Slide it down to see how much rests on it." },
  "in-step": { label: "Raise it every year by", min: 0, max: 15, step: 1, start: 0, unit: "%", help: "Many people raise their SIP when their salary goes up." },
};

export function SipCalculator() {
  const calc = useCalc("calc-sip", SPECS);
  const { v, field } = calc;
  const age = v["in-age"];
  const stop = v["in-stop"];
  const years = Math.max(stop - age, 0);
  const plan = useMemo(() => {
    const [monthly, ret, step] = [v["in-sip"], v["in-ret"] / 100, v["in-step"] / 100];
    const at = (y: number) => ({ worth: sipCorpus(monthly, y, ret, step), paid: totalPaidIn(monthly, y, step) });
    return { now: at(years), five: at(years + 5), ten: at(years + 10), line: Array.from({ length: years + 1 }, (_, y) => ({ x: age + y, ...at(y) })) };
  }, [v, years, age]);

  // Nobody starts investing before they are born: for a young age the extra years go on the end.
  const more = (n: number) => (age - n >= SPECS["in-age"].min ? `Start ${n} years sooner` : `Run ${n} years longer`);
  const rows = [
    { label: "Your plan", years, ...plan.now },
    { label: more(5), years: years + 5, ...plan.five },
    { label: more(10), years: years + 10, ...plan.ten },
  ];
  const gap = plan.ten.worth - plan.now.worth;
  const takeaway = years < 10
    ? `With ${years} ${years === 1 ? "year" : "years"} to go, the amount you put in matters more than the return. Even a small increase makes a real difference.`
    : gap > plan.now.worth
      ? `Ten more years would add ₹${shortINR(gap)}, more than the whole plan is worth now. That is no reason to regret the past. It is the reason to protect the years ahead.`
      : `Ten more years would add ₹${shortINR(gap)}, about ${Math.round((gap / plan.now.worth) * 100)}% more for the same monthly effort. That is no reason to regret the past. It is the reason to guard every year ahead.`;

  return (
    <>
      <Workbench calc={calc} formLabel="Your SIP"
        fields={(Object.keys(SPECS) as (keyof typeof SPECS)[]).map((k) => <Field key={k} {...field(k)} />)}
        label={years > 0 ? `At ${stop}, you could have` : "Check the ages"} short={years > 0 ? <>₹{shortINR(plan.now.worth)}</> : "-"}
        answer={years > 0 ? <Rupees value={plan.now.worth} className={BIG} />
          : <p className="mt-3 text-2xl leading-snug font-bold">The stop age is {stop} and you are {age}, so there is no time for the money to grow. Move the stop age above {age}.</p>}>
        {years > 0 && <>
          <Figures items={[
            { label: "You put in", value: `₹${shortINR(plan.now.paid)}`, line: WHITE },
            { label: "Growth adds", value: `₹${shortINR(Math.max(0, plan.now.worth - plan.now.paid))}`, line: GOLD },
          ]} />
          <MoneyChart rows={plan.line} tick={(x) => `Age ${x}`}
            lines={[{ key: "worth", name: "Worth", color: GOLD, fill: 0.42 }, { key: "paid", name: "Put in", color: WHITE }]}
            summary={`Chart from age ${age} to ${stop}. You put in ₹${shortINR(plan.now.paid)} and it grows to ₹${shortINR(plan.now.worth)}.`} />
          <Note>An illustration at {v["in-ret"]}% a year, an assumption, not a promise. Before tax and inflation.</Note>
        </>}
      </Workbench>
      {years > 0 && (
        <Band title="What a few more years would add" text={<p>{takeaway}</p>}>
          <div className="space-y-7">
            {rows.map((r, i) => (
              <Bar key={r.label} strong={i === 0} label={r.label} note={`${r.years} years`} value={`₹${shortINR(r.worth)}`} share={(r.worth / plan.ten.worth) * 100}
                under={i > 0 ? `₹${shortINR(r.worth - plan.now.worth)} more, for ₹${shortINR(r.paid - plan.now.paid)} more put in` : undefined} />
            ))}
          </div>
        </Band>
      )}
    </>
  );
}
