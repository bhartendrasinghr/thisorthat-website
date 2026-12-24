"use client";

import { useMemo } from "react";
import { inr, shortINR } from "@/lib/format";
import { retirement } from "@/lib/plans";
import { Band, Bar, BIG, Field, Figures, GOLD, MoneyChart, MoreFields, Note, Rupees, useCalc, Verdict, WHITE, Workbench, YearTable } from "./kit";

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
  const fits = life > at && at >= age;
  const covered = p.gap === 0;
  const share = (p.sip / spend) * 100;

  const verdict = p.yearsToGo === 0
    ? covered ? { id: "now-ok", title: "What you have covers it", text: `Your ₹${shortINR(v["in-cur"])} is enough for this spending on these assumptions. Real returns are bumpier than any table, so leave some room.` }
      : { id: "now-gap", title: `₹${shortINR(p.gap)} still to find`, text: "There are no saving years left between now and the age you chose. Working a little longer or spending a little less each changes this number a lot. Try either one." }
    : covered ? { id: "covered", title: "You are already on track", text: `Your ₹${shortINR(v["in-cur"])} could grow to ₹${shortINR(p.savedThen)} by ${at}. That is ₹${shortINR(p.savedThen - p.needed)} more than this plan needs, with nothing added.` }
    : p.yearsToGo < 5 ? { id: "short", title: "A lot to ask of a few years", text: `With ${p.yearsToGo} ${p.yearsToGo === 1 ? "year" : "years"} to go, saving alone carries a heavy load. This doesn't fit yet. Here's what would change it most: a few more working years, or a smaller monthly spend.` }
    : share > 50 ? { id: "heavy", title: "Heavy, as it stands", text: `That is ${Math.round(share)}% of what you spend each month today. Retiring a little later, or on a little less, makes it lighter. The bars below show by how much.` }
    : share > 25 ? { id: "steady", title: "Doable, with a steady hand", text: `That is ${Math.round(share)}% of what you spend each month today. Pauses happen. What matters is starting again.` }
    : { id: "light", title: "Well within reach", text: `That is ${Math.round(share)}% of what you spend each month today. Time is doing most of the work for you.` };

  return (
    <>
      <Workbench calc={calc} formLabel="Your retirement"
        fields={<>
          {(["in-age", "in-ret", "in-life", "in-exp", "in-cur"] as const).map((k) => <Field key={k} {...field(k)} />)}
          <MoreFields title="Inflation and returns">{(["in-inf", "in-pre", "in-post"] as const).map((k) => <Field key={k} {...field(k)} />)}</MoreFields>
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
          <Verdict id={verdict.id} title={verdict.title}>{verdict.text}</Verdict>
          <MoneyChart rows={p.path.map(({ age: x, building, spending }) => ({ x, building, spending }))} tick={(x) => `Age ${x}`}
            lines={[{ key: "building", name: "Building", color: GOLD, fill: 0.42 }, { key: "spending", name: "Left to spend", color: WHITE, fill: 0.16 }]}
            summary={`Chart from age ${age} to ${life}. The money builds to ₹${shortINR(Math.max(p.needed, p.savedThen))} at ${at}, then is spent down until ${life}.`} />
          <Note>Gold is the years you build, white the years you spend. An illustration at {v["in-pre"]}% a year before retirement, {v["in-post"]}% after, and {v["in-inf"]}% inflation. These are assumptions, not promises.</Note>
        </>}
      </Workbench>

      {fits && !covered && p.yearsToGo > 0 && (
        <Band title="What a little more time does"
          text={<><p>₹{inr(spend)} a month today becomes ₹{shortINR(p.spendThen)} by the time you are {at}, for the same life. That is inflation at work, and it is why the number looks so large.</p>
            <p>If the monthly amount feels heavy, you are not behind. Each extra working year adds to the pot and shortens the years it must last.</p></>}>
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
