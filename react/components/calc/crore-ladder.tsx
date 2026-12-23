"use client";

import { shortINR } from "@/lib/format";
import { priceOf } from "@/lib/plans-more";
import { cn } from "@/lib/utils";
import { Band, BIG, Bar, Choice, Figures, Note, Rupees, useCalc, Verdict, Workbench } from "./kit";

const CR = 10_000_000;
const YEARS = [5, 10, 15, 20, 25, 30];
const RATES = [6, 7, 8, 10, 12, 13, 14, 15];
const INFLATION = 1.06;
const SPECS = {
  target: { label: "Target", min: 1, max: 10, step: 1, start: 1 },
  once: { label: "Once", min: 0, max: 1, step: 1, start: 0 },
  years: { label: "Years", min: 5, max: 30, step: 5, start: 20 },
  rate: { label: "Rate", min: 6, max: 15, step: 1, start: 12 },
};

export function CroreLadderCalculator() {
  const calc = useCalc("calc-crore-ladder", SPECS);
  const { v, set } = calc;
  const once = v.once === 1;
  const years = YEARS.includes(v.years) ? v.years : 20;
  const rate = RATES.includes(v.rate) ? v.rate : 12;
  const target = v.target * CR;
  const need = priceOf(target, years, rate, once);
  const grown = target * INFLATION ** years;
  const per = once ? "once, today" : "every month";
  return (
    <>
      <Workbench calc={calc} formLabel="Your target" label={`For ₹${v.target} Cr in ${years} years, at ${rate}%, you would put in ${per}`} short={<>₹{shortINR(need)}</>} answer={<Rupees value={need} className={BIG} />}
        fields={<>
          <Choice label="Your target, in crore" value={v.target} onChange={(n) => set("target", n)} columns={5} options={Array.from({ length: 10 }, (_, i) => ({ value: i + 1, label: `₹${i + 1}` }))} />
          <Choice label="How would you put it in?" value={v.once} onChange={(n) => set("once", n)} options={[{ value: 0, label: "Every month" }, { value: 1, label: "Once, today" }]} />
          <Choice label="Years you can give it" value={years} onChange={(n) => set("years", n)} columns={3} options={YEARS.map((n) => ({ value: n, label: `${n} years` }))} />
          <Choice label="Yearly return you assume" value={rate} onChange={(n) => set("rate", n)} columns={4} options={RATES.map((n) => ({ value: n, label: `${n}%` }))} />
        </>}>
        <Figures items={[{ label: "You put in", value: `₹${shortINR(once ? need : need * 12 * years)}` }, { label: "Growth, if the rate holds", value: `₹${shortINR(target - (once ? need : need * 12 * years))}` }]} />
        <Verdict id={`${years}-${v.target}`} title="The crore will be smaller by then">₹{v.target} Cr in {years} years would buy what ₹{shortINR(target / INFLATION ** years)} buys today, if prices rise 6% a year. To arrive with today&apos;s buying power, the target is ₹{shortINR(grown)}, which asks for ₹{shortINR(priceOf(grown, years, rate, once))} {per}.</Verdict>
        <Note>The rate is your assumption, not a promise, and not what any product will pay. Higher rates come with bigger falls and less certainty.</Note>
      </Workbench>
      <section className="shell pb-16">
        <h2 className="text-3xl font-bold tracking-tight">Every rung for ₹{v.target} Cr</h2>
        <p className="mt-3 max-w-[60ch] text-muted-foreground">What to put in {per}. Pick any figure to see it worked out above.</p>
        <div className="relative mt-6 overflow-x-auto rounded-xl border border-border" tabIndex={0} role="region" aria-label="What to put in, by rate and years">
          <table className="num w-full min-w-[680px] text-right">
            <thead className="bg-muted"><tr><th scope="col" className="sticky left-0 bg-muted px-4 py-3 text-left font-semibold">If it earns</th>{YEARS.map((y) => <th key={y} scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">{y} years</th>)}</tr></thead>
            <tbody>
              {RATES.map((r) => (
                <tr key={r} className="border-t border-border">
                  <th scope="row" className="sticky left-0 bg-background px-4 text-left font-bold">{r}%</th>
                  {YEARS.map((y) => {
                    const on = y === years && r === rate;
                    return <td key={y} className="p-1"><button type="button" aria-pressed={on} aria-label={`${r}% for ${y} years: ₹${shortINR(priceOf(target, y, r, once))}`} onClick={() => { set("years", y); set("rate", r); }} className={cn("min-h-11 w-full rounded-md px-3 text-right whitespace-nowrap", on ? "bg-primary font-bold text-white" : "hover:bg-muted")}>₹{shortINR(priceOf(target, y, r, once))}</button></td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <Band title="Time brings the price down most"
        text={<><p>Same target, same {rate}% rate. Giving it 30 years in place of 5 makes the amount about <strong className="text-foreground">{Math.round(priceOf(target, 5, rate, once) / priceOf(target, 30, rate, once))} times smaller</strong>.</p><p>Nobody controls the return they get. The years you give it are the part you have more say in.</p></>}>
        <div className="space-y-6">{YEARS.map((y) => <Bar key={y} label={`${y} years`} value={`₹${shortINR(priceOf(target, y, rate, once))}`} share={(priceOf(target, y, rate, once) / priceOf(target, 5, rate, once)) * 100} strong={y === years} />)}</div>
      </Band>
    </>
  );
}
