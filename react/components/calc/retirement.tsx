"use client";

import { useMemo } from "react";
import { inr, shortINR } from "@/lib/format";
import { retirement } from "@/lib/plans";
import { Band, Bar, BIG, Field, Figures, GOLD, MoneyChart, Note, Rupees, useCalc, Verdict, WHITE, Workbench, YearTable } from "./kit";

const SPECS = {
  "in-age": { label: "Your age today", min: 20, max: 65, step: 1, start: 30, unit: "years" },
  "in-ret": { label: "Retire at", min: 40, max: 75, step: 1, start: 60, unit: "years" },
  "in-life": { label: "Plan until age", min: 60, max: 100, step: 1, start: 85, unit: "years" },
  "in-exp": { label: "Monthly spending today", min: 20_000, max: 500_000, step: 5_000, start: 50_000, prefix: "₹" },
  "in-cur": { label: "Already invested", min: 0, max: 50_000_000, step: 100_000, start: 0, prefix: "₹", wide: true, help: "You can type 5L or 1.5Cr." },
  "in-inf": { label: "Inflation", min: 3, max: 10, step: 0.5, start: 6, unit: "% a year" },
  "in-pre": { label: "Return before you retire", min: 6, max: 16, step: 0.5, start: 12, unit: "% a year" },
  "in-post": { label: "Return after you retire", min: 5, max: 12, step: 0.5, start: 8, unit: "% a year", help: "All three are assumptions, not promises. Change them and see how much rests on them." },
};

export function RetirementCalculator() {
  const calc = useCalc("calc-retirement", SPECS);
  const { v, field } = calc;
  const age = v["in-age"];
  const at = v["in-ret"];
  const life = v["in-life"];
  const spend = v["in-exp"];
  const input = useMemo(() => ({
    age, retireAt: at, lifespan: life, spend, saved: v["in-cur"],
    inflation: v["in-inf"] / 100, before: v["in-pre"] / 100, after: v["in-post"] / 100,
  }), [age, at, life, spend, v]);
  const p = useMemo(() => retirement(input), [input]);
  const later = useMemo(() => [0, 2, 5].map((n) => ({ n, sip: retirement({ ...input, retireAt: at + n, lifespan: Math.max(life, at + n + 1) }).sip })), [input, at, life]);
  const steps = useMemo(() => {
    const near = (k: "in-inf" | "in-pre", by: number) => [-by, 0, by].map((d) => v[k] + d).filter((x) => x >= 1);
    return {
      returns: near("in-pre", 2),
      rows: near("in-inf", 1).map((inf) => ({ inf, sips: near("in-pre", 2).map((pre) => retirement({ ...input, inflation: inf / 100, before: pre / 100 }).sip) })),
    };
  }, [input, v]);
  const fits = life > at && at >= age;
  const covered = p.gap === 0;

  // Facts about the sum only. We don't know the reader's income, loans or family, so nothing here says whether it is easy or hard.
  const saved = `₹${shortINR(v["in-cur"])}`;
  const result = p.yearsToGo === 0
    ? covered ? { id: "now-ok", title: `On these assumptions, ${saved} covers this spending until ${life}` }
      : { id: "now-gap", title: `On these assumptions, you would need ₹${shortINR(p.gap)} more today` }
    : covered ? { id: "covered", title: `On these assumptions, your ${saved} grows to ₹${shortINR(p.savedThen)} by ${at}, with nothing added` }
    : { id: "monthly", title: `On these assumptions, you would invest ₹${inr(Math.round(p.sip))} a month for ${p.yearsToGo} ${p.yearsToGo === 1 ? "year" : "years"}` };

  return (
    <>
      <Workbench calc={calc} formLabel="Your retirement"
        fields={<>
          {(["in-age", "in-ret", "in-life", "in-exp", "in-cur"] as const).map((k) => <Field key={k} {...field(k)} />)}
          <div className="space-y-5 border-t border-border pt-6">
            <h2 className="text-xl font-bold">What this assumes</h2>
            {(["in-inf", "in-pre", "in-post"] as const).map((k) => <Field key={k} {...field(k)} />)}
          </div>
        </>}
        label={fits ? `What you would need at ${at}` : "Check the ages"}
        short={fits ? <>₹{shortINR(p.needed)}</> : "-"}
        answer={fits ? <Rupees value={p.needed} className={BIG} /> : (
          <p className="mt-3 text-2xl leading-snug font-bold">{at < age ? `You are ${age} and the retirement age is ${at}. Move it to ${age} or later.` : `The plan ends at ${life}, before it begins at ${at}. Move "Plan until age" past ${at}.`}</p>
        )}>
        {fits && <>
          <Figures items={[
            { label: "To invest every month", value: covered || p.yearsToGo === 0 ? "₹0" : `₹${inr(Math.round(p.sip))}` },
            { label: `Monthly spending at ${at}`, value: `₹${shortINR(p.spendThen)}` },
          ]} />
          <Verdict id={result.id} title={result.title}>We assumed prices rise {v["in-inf"]}% a year, your money grows {v["in-pre"]}% a year before you retire and {v["in-post"]}% after, and you live to {life}. We have not asked about your income, loans or family, so this cannot tell you whether the amount is affordable.</Verdict>
          <MoneyChart rows={p.path.map(({ age: x, building, spending }) => ({ x, building, spending }))} tick={(x) => `Age ${x}`}
            lines={[{ key: "building", name: "Building", color: GOLD, fill: 0.42 }, { key: "spending", name: "Left to spend", color: WHITE, fill: 0.16 }]}
            summary={`Chart from age ${age} to ${life}. The money builds to ₹${shortINR(Math.max(p.needed, p.savedThen))} at ${at}, then is spent down until ${life}.`} />
          <Note>Gold is the years you build, white the years you spend. An illustration, not a promise.</Note>
        </>}
      </Workbench>

      {fits && !covered && p.yearsToGo > 0 && (
        <section className="shell pb-16">
          <h2 className="text-3xl leading-tight font-bold tracking-tight">How much rests on the assumptions</h2>
          <p className="mt-3 max-w-[62ch] text-lg text-muted-foreground">The monthly amount for the same plan, if inflation or returns turn out different. Nobody knows which one you will get.</p>
          <table className="num mt-6 w-full max-w-[820px] text-right text-[15px] sm:text-lg">
            <caption className="sr-only">Monthly investment at different inflation rates and returns before retirement</caption>
            <thead><tr className="border-b border-foreground/20 align-bottom">
              <th scope="col" className="py-3 pr-3 text-left font-semibold">If prices rise by</th>
              {steps.returns.map((r) => <th key={r} scope="col" className="px-3 py-3 font-semibold">Money grows {r}%</th>)}
            </tr></thead>
            <tbody>{steps.rows.map((row) => (
              <tr key={row.inf} className="border-b border-border">
                <th scope="row" className="py-3.5 pr-3 text-left font-semibold">{row.inf}% a year</th>
                {row.sips.map((sip, i) => <td key={steps.returns[i]} className={row.inf === v["in-inf"] && steps.returns[i] === v["in-pre"] ? "bg-tint px-3 py-3.5 font-bold" : "px-3 py-3.5"}>₹{inr(Math.round(sip))}</td>)}
              </tr>
            ))}</tbody>
          </table>
          <p className="mt-3 text-[15px] text-muted-foreground">The shaded figure is the one you set above.</p>
        </section>
      )}

      {fits && !covered && p.yearsToGo > 0 && (
        <Band title="What a little more time does"
          text={<><p>₹{inr(spend)} a month today becomes ₹{shortINR(p.spendThen)} by the time you are {at}, for the same life. That is inflation at work, and it is why the number looks so large.</p>
            <p>Each extra working year adds to the pot and shortens the years it must last.</p></>}>
          <div className="space-y-7">
            {later.map(({ n, sip }) => (
              <Bar key={n} strong={n === 0} label={`Retire at ${at + n}`} note={n === 0 ? "your plan" : `${n} years later`} value={`₹${inr(Math.round(sip))}`} share={(sip / later[0].sip) * 100}
                under={n > 0 ? `₹${inr(Math.round(later[0].sip - sip))} less every month` : undefined} />
            ))}
          </div>
        </Band>
      )}

      {fits && (
        <YearTable title="See the working, year by year" head={["Age", "Monthly spending", "At the start", "Taken out", "Growth", "At the end"]}
          intro={`Each month's spending comes out first, and what is left grows. The last row ends near zero, because ₹${shortINR(p.needed)} is exactly enough to last until ${life} and no more.`}
          rows={p.years.map((y) => [String(y.age), `₹${inr(Math.round(y.monthly))}`, `₹${shortINR(y.start)}`, `₹${shortINR(y.withdrawn)}`, `₹${shortINR(Math.max(0, y.growth))}`, `₹${shortINR(Math.max(0, Math.round(y.end)))}`])} />
      )}
    </>
  );
}
