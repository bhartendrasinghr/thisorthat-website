"use client";

import { shortINR } from "@/lib/format";
import { emiForMonths, monthsForEmi, payDown, waysToClear } from "@/lib/plans-more";
import { cn } from "@/lib/utils";
import { Band, BIG, Bar, Choice, Field, Figures, GOLD, MoneyChart, Note, useCalc, Verdict, WHITE, Workbench } from "./kit";

const SPECS = {
  "in-loan": { label: "What you still owe", min: 500_000, max: 30_000_000, step: 100_000, start: 4_000_000, prefix: "₹", wide: true, typedMax: 500_000_000, help: "From your latest statement. You can type 40L." },
  "in-rate": { label: "Interest rate", min: 6, max: 14, step: 0.05, start: 8.5, unit: "% a year" },
  "in-tenure": { label: "Time left", min: 6, max: 360, step: 1, start: 216, unit: "months" },
  // 0 means "work it out from the time left".
  emi: { label: "Your EMI", min: 0, max: 5_000_000, step: 500, start: 0, prefix: "₹" },
  mode: { label: "Mode", min: 0, max: 1, step: 1, start: 0 },
  "in-mextra": { label: "Extra every month", min: 0, max: 200_000, step: 500, start: 5_000, prefix: "₹", wide: true, typedMax: 10_000_000 },
  "in-yextra": { label: "Extra once a year", min: 0, max: 2_000_000, step: 1_000, start: 0, prefix: "₹", wide: true, typedMax: 100_000_000, help: "From a bonus, for example." },
  "in-lump": { label: "One amount, today", min: 0, max: 10_000_000, step: 50_000, start: 0, prefix: "₹", wide: true, typedMax: 500_000_000 },
  "in-target": { label: "Clear the loan in", min: 1, max: 29, step: 1, start: 10, unit: "years" },
  way: { label: "Way", min: 0, max: 2, step: 1, start: 0 },
};
const time = (months: number) => {
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y && `${y} ${y === 1 ? "year" : "years"}`, m && `${m} ${m === 1 ? "month" : "months"}`].filter(Boolean).join(" ") || "0 months";
};
const short = (months: number) => `${Math.floor(months / 12)}y ${months % 12}m`;

export function PrepayCalculator() {
  const calc = useCalc("calc-prepay", SPECS);
  const { v, set, field } = calc;
  const loan = v["in-loan"];
  const rate = v["in-rate"];
  const emi = v.emi || emiForMonths(loan, rate, v["in-tenure"]);
  const terms = (k: "in-loan" | "in-rate" | "in-tenure") => ({ ...field(k), onChange: (n: number) => { set(k, n); set("emi", 0); } });
  const setEmi = (n: number) => {
    set("emi", n);
    const months = monthsForEmi(loan, rate, n);
    if (months !== null) set("in-tenure", Math.min(360, Math.max(6, Math.round(months))));
  };
  const base = payDown(loan, rate, emi);
  const stuck = base.months === null;
  const longest = Math.max(1, Math.ceil(v["in-tenure"] / 12) - 1);
  const target = Math.min(v["in-target"], longest);
  const byDate = v.mode === 1;
  const ways = byDate && !stuck ? waysToClear(loan, rate, emi, target * 12) : null;
  const options = ways ? [
    { name: "More every month", says: `₹${shortINR(ways.monthly)} on top of each EMI`, extra: { monthly: ways.monthly } },
    { name: "Once a year", says: `₹${shortINR(ways.yearly)} every year`, extra: { yearly: ways.yearly } },
    { name: "One amount today", says: `₹${shortINR(ways.now)}, then the same EMI`, extra: { now: ways.now } },
  ].map((o) => ({ ...o, run: payDown(loan, rate, emi, o.extra) })) : [];
  const now = Math.min(v["in-lump"], loan);
  const extra = options.length ? options[v.way].extra : { monthly: v["in-mextra"], yearly: v["in-yextra"], now };
  const plan = payDown(loan, rate, emi, extra);
  const months = plan.months ?? 0;
  const added = Object.values(extra).some((n) => n > 0);
  const saved = Math.max(0, base.interest - plan.interest);
  const sooner = Math.max(0, (base.months ?? 0) - months);
  const horizon = Math.ceil((base.months ?? 0) / 12);
  const at = (series: number[], y: number) => series[Math.min(series.length - 1, y * 12)] ?? 0;
  const rows = Array.from({ length: horizon + 1 }, (_, y) => ({ x: y, before: at(base.balance, y), after: y * 12 < months + 12 ? at(plan.balance, y) : undefined }));
  const verdict = stuck ? { id: "stuck", title: "This EMI only covers the interest", text: `At ₹${shortINR(emi)} a month the loan cannot shrink. The first month's interest alone is ₹${shortINR((loan * rate) / 1200)}. A higher EMI gets it moving.` }
    : !added ? { id: "none", title: "This is your loan as it stands", text: "Add a little every month, once a year or today, and watch the years fall away." }
    : { id: "saves", title: `${time(sooner)} sooner`, text: `You would pay ₹${shortINR(saved)} less in interest. Left alone, the loan runs ${time(base.months ?? 0)}.` };
  const later = [12, 60, 120].filter((m) => m < (base.months ?? 0) - 12).map((m) => {
    // The same lakh paid later: run to that month, then pay it down from the balance left.
    const left = base.balance[m];
    const without = payDown(left, rate, emi).interest;
    return { m, saves: without - payDown(left, rate, emi, { now: 100_000 }).interest };
  });
  const most = Math.max(1, ...later.map((l) => l.saves));
  return (
    <>
      <Workbench calc={calc} formLabel="Your home loan" label={stuck ? "The loan clears" : added ? "With this, the loan is gone in" : "The loan is gone in"}
        short={stuck ? "Not yet" : short(months)} answer={<p className={cn(BIG, "text-[clamp(40px,5.6vw,68px)]")}>{stuck ? "Not yet" : time(months)}</p>}
        fields={<>
          <Field {...terms("in-loan")} /><Field {...terms("in-rate")} />
          <Field {...terms("in-tenure")} spec={{ ...SPECS["in-tenure"], help: `That is ${time(v["in-tenure"])}.` }} />
          <Field spec={{ ...SPECS.emi, max: Math.max(20_000, Math.ceil(loan / 20)), help: "Worked out for you. If you know yours, type it in." }} value={Math.round(emi)} onChange={setEmi} />
          <div className="border-t border-border pt-6"><Choice label="What would you like to set?" value={v.mode} onChange={(n) => set("mode", n)} options={[{ value: 0, label: "The amount" }, { value: 1, label: "The date" }]} /></div>
          {byDate ? <Field spec={{ ...SPECS["in-target"], max: Math.max(2, longest) }} value={target} onChange={(n) => set("in-target", n)} />
            : (["in-mextra", "in-yextra", "in-lump"] as const).map((k) => <Field key={k} {...field(k)} />)}
        </>}>
        {options.length > 0 && (
          <div role="group" aria-label={`Three ways to clear it in ${target} years`} className="mt-6 grid gap-2">
            {options.map((o, i) => (
              <button key={o.name} type="button" aria-pressed={v.way === i} onClick={() => set("way", i)}
                className={cn("flex min-h-16 items-center justify-between gap-4 rounded-lg border px-4 py-3 text-left transition-colors", v.way === i ? "border-marigold bg-white/10" : "border-white/25 hover:bg-white/5")}>
                <span><strong className="block text-lg">{o.name}</strong><span className="num text-[15px] text-[#c9c3b5]">{o.says}</span></span>
                <span className="shrink-0 text-right"><span className="block text-[14px] text-[#c9c3b5]">Interest saved</span><strong className="num">₹{shortINR(Math.max(0, base.interest - o.run.interest))}</strong></span>
              </button>
            ))}
          </div>
        )}
        <Verdict id={verdict.id} title={verdict.title}>{verdict.text}</Verdict>
        {!stuck && <>
          <Figures items={[{ label: "Interest, as it stands", value: `₹${shortINR(base.interest)}`, line: WHITE }, ...(added ? [{ label: "Interest, with this", value: `₹${shortINR(plan.interest)}`, line: GOLD }] : [])]} />
          <MoneyChart rows={rows} lines={[{ key: "before", name: "As it stands", color: WHITE }, ...(added ? [{ key: "after", name: "With this", color: GOLD, fill: 0.35 }] : [])]}
            tick={(x) => (x === 0 ? "Today" : `Year ${x}`)} summary={`What you owe over time. As it stands it clears in ${time(base.months ?? 0)}${added ? `; with this, in ${time(months)}` : ""}.`} />
        </>}
        <Note>At a steady {rate}%. Home loan rates usually float, so the real dates will move.</Note>
      </Workbench>
      <Band title="The same money does more when it goes in early"
        text={<>
          <p>Early on, most of an EMI is interest. Money you add goes straight to the loan itself, so it stops that part from ever charging interest again.</p>
          <p>Each rupee you prepay saves interest at your loan&apos;s own rate, {rate}% here. Whether that beats another use of the money depends on your tax, your emergency fund, how long you can wait and how steady your income is. A SEBI registered investment adviser can look at that with you.</p>
          <p>Many lenders do not charge for prepaying a floating-rate home loan. Check your own agreement first.</p>
        </>}>
        {later.length > 0 ? <>
          <p className="mb-6 font-semibold">Interest saved by one extra ₹1 lakh, paid after</p>
          <div className="space-y-7">{later.map((l, i) => <Bar key={l.m} label={l.m === 12 ? "1 year" : `${l.m / 12} years`} value={`₹${shortINR(l.saves)}`} share={(l.saves / most) * 100} strong={i === 0} />)}</div>
        </> : <p className="text-muted-foreground">This loan is close to its end, so the timing of extra money makes little difference.</p>}
      </Band>
    </>
  );
}
