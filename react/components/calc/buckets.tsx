"use client";

import { shortINR } from "@/lib/format";
import { buckets, smallestThatLasts } from "@/lib/plans-more";
import { Band, BIG, Choice, Field, Figures, GOLD, MoneyChart, MoreFields, Note, Rupees, useCalc, Verdict, WHITE, Workbench, YearTable } from "./kit";

const SKY = "#8fb0e3";
const SPECS = {
  "in-retire": { label: "Retire at", min: 40, max: 75, step: 1, start: 60, unit: "years" },
  "in-plan": { label: "Plan until age", min: 70, max: 100, step: 1, start: 90, unit: "years", help: "Longer is safer. Outliving the money is the real risk." },
  "in-corpus": { label: "Money at retirement", min: 2_500_000, max: 200_000_000, step: 500_000, start: 30_000_000, prefix: "₹", wide: true, typedMax: 5_000_000_000, help: "You can type 3Cr or 75L." },
  "in-exp": { label: "Monthly spending then", min: 10_000, max: 1_000_000, step: 5_000, start: 100_000, prefix: "₹", wide: true, typedMax: 20_000_000, help: "In the year you retire, not today." },
  "in-inf": { label: "Inflation", min: 3, max: 10, step: 0.5, start: 6, unit: "% a year" },
  earning: { label: "Income after retiring", min: 0, max: 1, step: 1, start: 0 },
  "in-inc": { label: "Monthly income", min: 0, max: 1_000_000, step: 5_000, start: 50_000, prefix: "₹", wide: true, help: "Consulting, part-time work or rent." },
  "in-earn": { label: "Until age", min: 41, max: 85, step: 1, start: 67, unit: "years" },
  "in-incg": { label: "Income changes by", min: -10, max: 15, step: 0.5, start: 0, unit: "% a year", help: "Use a minus if it tapers off." },
  "in-b1y": { label: "First bucket holds", min: 1, max: 6, step: 1, start: 3, unit: "years" },
  "in-b1r": { label: "First bucket earns", min: 2, max: 9, step: 0.25, start: 6, unit: "% a year" },
  "in-b2y": { label: "Second bucket holds", min: 2, max: 15, step: 1, start: 7, unit: "years" },
  "in-b2r": { label: "Second bucket earns", min: 4, max: 11, step: 0.25, start: 8, unit: "% a year" },
  "in-b3r": { label: "Third bucket earns", min: 6, max: 15, step: 0.25, start: 12, unit: "% a year", help: "All three are assumptions, not promises." },
};

export function BucketsCalculator() {
  const calc = useCalc("calc-buckets", SPECS);
  const { v, set, field } = calc;
  const retireAt = v["in-retire"];
  const until = Math.max(v["in-plan"], retireAt + 1);
  const earning = v.earning === 1;
  const earnUntil = Math.max(v["in-earn"], retireAt + 1);
  const input = {
    retireAt, until, corpus: v["in-corpus"], spend: v["in-exp"], inflation: v["in-inf"], firstYears: v["in-b1y"], firstPct: v["in-b1r"],
    nextYears: v["in-b2y"], nextPct: v["in-b2r"], restPct: v["in-b3r"], income: earning ? v["in-inc"] : 0, earnUntil, incomeGrowth: v["in-incg"],
  };
  const p = buckets(input);
  const lasts = p.runsOut === null;
  const needed = lasts ? null : smallestThatLasts(input, "corpus");
  const income = lasts || !earning ? null : smallestThatLasts(input, "income");
  const cover = v["in-b1y"] + v["in-b2y"];
  const d = p.dayOne;
  const total = d.first + d.next + d.rest;
  const split = [
    { name: "First", color: GOLD, amount: d.first, job: `The first ${v["in-b1y"]} years of bills. Kept where it can be reached and does not swing.` },
    { name: "Second", color: WHITE, amount: d.next, job: `The ${v["in-b2y"]} years after that. Steadier money, waiting its turn.` },
    { name: "Third", color: SKY, amount: d.rest, job: "Everything later. It has the longest to wait, so it can ride out bad years." },
  ];
  const verdict = lasts
    ? { id: "lasts", title: "The money lasts", text: `At ${until} there would still be ₹${shortINR(p.left)}. That is not waste. It is the cushion for a health scare, a helping hand or a longer life.` }
    : { id: "short", title: "It runs short, as it stands", text: `This isn't a no, it's a not-like-this. ${needed ? `₹${shortINR(needed)} at retirement would carry it to ${until}, ₹${shortINR(needed - input.corpus)} more than you have here.` : ""} ${income ? `So would an income of ₹${shortINR(income)} a month until ${earnUntil}.` : ""} Spending less or retiring later also closes the gap.` };
  const own = (r: (typeof p.rows)[number]) => ({ x: r.age, first: r.first, next: r.next, rest: r.rest, upTo2: r.first + r.next, upTo3: r.first + r.next + r.rest });
  return (
    <>
      <Workbench calc={calc} formLabel="Your retirement" label={lasts ? `Left over at ${until}` : "The money runs out at age"} short={lasts ? <>₹{shortINR(p.left)}</> : p.runsOut}
        answer={lasts ? <Rupees value={p.left} className={BIG} /> : <p className={BIG}>{p.runsOut}</p>}
        fields={<>
          {(["in-retire", "in-plan", "in-corpus", "in-exp", "in-inf"] as const).map((k) => <Field key={k} {...field(k)} />)}
          {v["in-plan"] <= retireAt && <p className="text-[15px] font-semibold text-[#c21b18]">The plan has to run past retirement, so {until} is used.</p>}
          <Choice label="Will you earn after retiring?" value={v.earning} onChange={(n) => set("earning", n)} options={[{ value: 0, label: "No" }, { value: 1, label: "For a while" }]} />
          {earning && (["in-inc", "in-earn", "in-incg"] as const).map((k) => <Field key={k} {...field(k)} />)}
          <MoreFields title="Size and return of each bucket">{(["in-b1y", "in-b1r", "in-b2y", "in-b2r", "in-b3r"] as const).map((k) => <Field key={k} {...field(k)} />)}</MoreFields>
        </>}>
        <Verdict id={verdict.id} title={verdict.title}>{verdict.text}</Verdict>
        <Figures items={split.map((b) => ({ label: `${b.name} bucket`, value: `₹${shortINR(b.amount)}`, line: b.color }))} />
        <MoneyChart rows={p.rows.map(own)} tick={(x) => `Age ${x}`}
          lines={[{ key: "upTo3", own: "rest", name: "Third", color: SKY, fill: 1 }, { key: "upTo2", own: "next", name: "Second", color: WHITE, fill: 1 }, { key: "first", own: "first", name: "First", color: GOLD, fill: 1 }]}
          summary={lasts ? `The three buckets from ${retireAt} to ${until}, ending with ₹${shortINR(p.left)}.` : `The three buckets run out at ${p.runsOut}.`} />
        <Note>On smooth returns every year. A bad first few years can empty a real plan sooner.</Note>
      </Workbench>
      <Band title="Sort the money by when you will spend it"
        text={<>
          <p>The point is to never have to sell in a crash to pay next month&apos;s bills. The first two buckets hold {cover} years of spending, so the third has time to recover before you need it.</p>
          <p>{d.full
            ? <>Changing the age you plan to does not change this split. The first two buckets hold a set number of years, and the third keeps the rest.</>
            : <>The first {cover} years alone need ₹{shortINR(d.wanted)}, more than there is, so little or nothing is left to grow. Sorting money into buckets protects its timing. It cannot create money that is not there.</>}</p>
          <p>₹{shortINR(input.spend)} a month becomes <strong className="text-foreground">₹{shortINR(input.spend * (1 + input.inflation / 100) ** (until - retireAt))}</strong> by {until}, at {input.inflation}% inflation.</p>
        </>}>
        <div className="flex h-6 gap-0.5" role="img" aria-label={split.map((b) => `${b.name} bucket ${Math.round((b.amount / total) * 100)}%`).join(", ")}>
          {split.filter((b) => b.amount > 0).map((b, i) => <span key={b.name} className={["bg-marigold", "bg-foreground", "bg-[#8fb0e3]"][split.indexOf(b)] + (i === 0 ? " rounded-l-[4px]" : "") + " transition-[width] duration-300 ease-out last:rounded-r-[4px]"} style={{ width: `${(b.amount / total) * 100}%` }} />)}
        </div>
        <dl className="mt-4 border-t border-border">
          {split.map((b, i) => (
            <div key={b.name} className="grid grid-cols-[16px_1fr_auto] gap-x-3 border-b border-border py-4">
              <i aria-hidden className={`mt-1.5 size-3.5 rounded-[3px] ${["bg-marigold", "bg-foreground", "bg-[#8fb0e3]"][i]}`} />
              <dt><strong>{b.name} bucket</strong><span className="block max-w-[46ch] text-[15px] text-muted-foreground">{b.job}</span></dt>
              <dd className="num text-right text-xl font-bold whitespace-nowrap">₹{shortINR(b.amount)}<span className="block text-[15px] font-normal text-muted-foreground">{Math.round((b.amount / total) * 100)}%</span></dd>
            </div>
          ))}
        </dl>
      </Band>
      <YearTable title="See the working, year by year" intro="You spend from the first bucket. At the end of each year it is topped up from the second, and the second from the third. Bucket amounts are at the end of the year."
        head={["Age", "You spend", ...(earning ? ["You earn"] : []), "Taken out", "First", "Second", "Third", "Third to second", "Into the first"]}
        rows={p.rows.map((r) => [String(r.age), `₹${shortINR(r.spend)}`, ...(earning ? [`₹${shortINR(r.income)}`] : []), `₹${shortINR(r.drawn)}`, `₹${shortINR(r.first)}`, `₹${shortINR(r.next)}`, `₹${shortINR(r.rest)}`, `₹${shortINR(r.toNext)}`, `₹${shortINR(r.toFirst)}`])} />
    </>
  );
}
