"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { shortINR } from "@/lib/format";
import { FINISH, grown, paidIn, race } from "@/lib/levers";
import { Band, Bar, BIG, Field, Figures, GOLD, MoneyChart, Note, Rupees, useCalc, Verdict, WHITE, Workbench } from "./kit";

const person = (monthly: number, start: number, stop: number) => ({
  monthly: { label: "Puts in each month", min: 0, max: 1_000_000, step: 500, start: monthly, prefix: "₹", plain: true },
  start: { label: "From age", min: 15, max: FINISH - 1, step: 1, start, plain: true },
  stop: { label: "Until age", min: 16, max: FINISH, step: 1, start: stop, plain: true },
});
const A = person(5_000, 25, FINISH), B = person(5_000, 35, FINISH);
const SPECS = {
  "a-monthly": A.monthly, "a-start": A.start, "a-stop": A.stop,
  "b-monthly": B.monthly, "b-start": B.start, "b-stop": B.stop,
  "race-return": { label: "Both earn, a year", min: 0, max: 18, step: 0.5, start: 11, unit: "%", plain: true },
  "m-save": { label: "You save every month", min: 500, max: 200_000, step: 500, start: 10_000, prefix: "₹", wide: true, typedMax: 10_000_000 },
  "m-ret": { label: "Return you assume", min: 1, max: 18, step: 0.5, start: 11, unit: "% a year", help: "An assumption, not a promise." },
  "m-yrs": { label: "For", min: 1, max: 45, step: 1, start: 25, unit: "years" },
};
type Key = keyof typeof SPECS;
const PRESETS: { name: string; set: Partial<Record<Key, number>> }[] = [
  { name: "Ten years apart", set: { "a-start": 25, "a-stop": 60, "b-start": 35, "b-stop": 60, "a-monthly": 5_000, "b-monthly": 5_000 } },
  { name: "Adhiraj stops at 35", set: { "a-start": 25, "a-stop": 35, "b-start": 35, "b-stop": 60, "a-monthly": 5_000, "b-monthly": 5_000 } },
  { name: "Ananya puts in double", set: { "a-start": 25, "a-stop": 60, "b-start": 35, "b-stop": 60, "a-monthly": 5_000, "b-monthly": 10_000 } },
];

/** What decided the race, in words. Never credits time when the winner simply put in more. */
function result(end: { a: number; b: number }, put: { a: number; b: number }) {
  if (!put.a || !put.b) return { id: "none", title: "One of them never starts", text: "Give both a monthly amount, and a starting age below the age they stop." };
  const first = end.a >= end.b;
  const [w, l] = first ? ["Adhiraj", "Ananya"] : ["Ananya", "Adhiraj"];
  const [we, le, wp, lp] = first ? [end.a, end.b, put.a, put.b] : [end.b, end.a, put.b, put.a];
  const each = `Each rupee ${w} put in became ₹${(we / wp).toFixed(1)}. Each of ${l}'s became ₹${(le / lp).toFixed(1)}.`;
  if ((we - le) / we < 0.02) return { id: "level", title: "They finish about level", text: each };
  if (wp < lp) return { id: `less-${w}`, title: `${w} put in less, and has more`, text: `${each} The difference is the number of years the money had.` };
  if (wp === lp) return { id: `same-${w}`, title: `The same money in, and ${w} has more`, text: `${each} Only the years were different.` };
  if (we / wp > le / lp) return { id: `both-${w}`, title: `${w} put in more, and had more time`, text: each };
  return { id: `more-${w}`, title: `${w} caught up by putting in more`, text: `${each} The larger amount made up for the shorter time.` };
}

export function LeversCalculator() {
  const calc = useCalc("wealth-levers", SPECS);
  const { v, set, field } = calc;
  const [a, b] = (["a", "b"] as const).map((p) => ({ monthly: v[`${p}-monthly`], start: v[`${p}-start`], stop: v[`${p}-stop`] }));
  const rows = useMemo(() => race(a, b, v["race-return"]), [v]); // eslint-disable-line react-hooks/exhaustive-deps
  const end = rows[rows.length - 1], put = { a: paidIn(a), b: paidIn(b) };
  const r = result(end, put);

  const [save, ret, yrs] = [v["m-save"], v["m-ret"], v["m-yrs"]];
  const total = grown(save, ret, yrs), paid = save * 12 * yrs;
  const levers = [
    { key: "time", label: "5 more years", more: grown(save, ret, yrs + 5) - total, under: `Includes ₹${shortINR(save * 60)} more of your own money` },
    { key: "return", label: "2% more a year", more: grown(save, ret + 2, yrs) - total, under: "Not something you can choose. Higher returns come with bigger falls" },
    { key: "save", label: "₹5,000 more a month", more: grown(save + 5_000, ret, yrs) - total, under: `Includes ₹${shortINR(60_000 * yrs)} more of your own money` },
  ];
  const most = Math.max(...levers.map((l) => l.more));
  const top = levers.find((l) => l.more === most)!;

  return (
    <>
      <div className="shell pb-16">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Two people, ten years apart</h2>
        <p className="mt-3 max-w-[64ch] text-lg text-muted-foreground">Adhiraj starts at 25 and Ananya at 35. Change anything and see who has more at 60.</p>
        <div role="group" aria-label="Try an example" className="mt-5 flex gap-2 overflow-x-auto pb-2">
          {PRESETS.map((p) => {
            const on = (Object.keys(p.set) as Key[]).every((k) => v[k] === p.set[k]);
            return <Button key={p.name} type="button" variant="outline" aria-pressed={on} onClick={() => (Object.keys(p.set) as Key[]).forEach((k) => set(k, p.set[k]!))} className="h-11 shrink-0 px-4 text-base font-semibold shadow-none aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-white">{p.name}</Button>;
          })}
        </div>
        <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-8">
          <form onSubmit={(e) => e.preventDefault()} aria-label="The two savers" className="order-2 min-w-0 rounded-xl border border-border p-6 sm:p-8 lg:order-1">
            {([["a", "Adhiraj"], ["b", "Ananya"]] as const).map(([p, name]) => (
              <fieldset key={p} className="mb-6 border-b border-border pb-6">
                <legend className="mb-3 text-xl font-bold">{name}</legend>
                <div className="space-y-3">{(["monthly", "start", "stop"] as const).map((f) => <Field key={f} {...field(`${p}-${f}`)} />)}</div>
              </fieldset>
            ))}
            <Field {...field("race-return")} />
          </form>
          <div className="on-ink order-1 min-w-0 rounded-xl bg-foreground p-6 text-white sm:p-8 lg:order-2">
            <p className="text-lg text-[#c9c3b5]">At age {FINISH}</p>
            <dl className="mt-3 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {([["Adhiraj", end.a, put.a, GOLD], ["Ananya", end.b, put.b, WHITE]] as const).map(([name, has, paidTotal, color]) => (
                <div key={name}>
                  <dt className="flex items-center gap-2 text-lg font-semibold"><i aria-hidden className="h-[3px] w-6 rounded-full" style={{ background: color }} />{name} has</dt>
                  <dd><Rupees value={has} className="num text-[clamp(38px,5vw,56px)] leading-none font-bold tracking-[-0.035em]" /><span className="num mt-2 block text-[15px] text-[#c9c3b5]">₹{shortINR(paidTotal)} put in</span></dd>
                </div>
              ))}
            </dl>
            <Verdict id={r.id} title={r.title}>{r.text}</Verdict>
            <MoneyChart rows={rows} tick={(x) => `Age ${x}`} lines={[{ key: "a", name: "Adhiraj", color: GOLD, fill: 0.25 }, { key: "b", name: "Ananya", color: WHITE }]}
              summary={`Chart to age ${FINISH}. Adhiraj ends with ₹${shortINR(end.a)} and Ananya with ₹${shortINR(end.b)}.`} />
            <Note>The same {v["race-return"]}% every year for both. An assumption, not a promise.</Note>
          </div>
        </div>
      </div>

      <section className="border-t border-border pt-16">
        <div className="shell pb-8">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Now try your own numbers</h2>
          <p className="mt-3 max-w-[64ch] text-lg text-muted-foreground">How much, at what return, for how long. Three things, one answer.</p>
        </div>
        <Workbench calc={calc} formLabel="Your three levers" label="You could have" short={`₹${shortINR(total)}`} answer={<Rupees value={total} className={BIG} />}
          fields={(["m-save", "m-ret", "m-yrs"] as const).map((k) => <Field key={k} {...field(k)} />)}>
          <Figures items={[{ label: "You put in", value: `₹${shortINR(paid)}`, line: WHITE }, { label: "Growth added", value: `₹${shortINR(Math.max(0, total - paid))}`, line: GOLD }]} />
          <MoneyChart rows={Array.from({ length: yrs + 1 }, (_, x) => ({ x, worth: grown(save, ret, x), paid: save * 12 * x }))} tick={(x) => (x === 0 ? "Today" : `Year ${x}`)}
            lines={[{ key: "worth", name: "Worth", color: GOLD, fill: 0.4 }, { key: "paid", name: "Put in", color: WHITE }]} summary={`₹${shortINR(save)} a month for ${yrs} years at ${ret}% becomes ₹${shortINR(total)}, of which ₹${shortINR(paid)} is your own money.`} />
          <Note>The same return every year, before tax and costs. An illustration, not a promise.</Note>
        </Workbench>
      </section>

      <Band title="What each lever would add"
        text={<><p>On your numbers, <strong className="text-foreground">{top.label}</strong> adds the most. Move the sliders above and the order can change.</p><p>Early on, saving more usually counts for most, because there is little money for growth to work on. Over long stretches, time takes over.</p></>}>
        <div className="space-y-7">{levers.map((l) => <Bar key={l.key} label={l.label} value={`+₹${shortINR(l.more)}`} share={(l.more / most) * 100} strong={l === top} under={l.under} />)}</div>
      </Band>
    </>
  );
}
