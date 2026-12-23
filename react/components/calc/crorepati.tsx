"use client";

import { useEffect, useMemo, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { shortINR } from "@/lib/format";
import { balanceAfter, monthsTo } from "@/lib/plans";
import { Band, Bar, BIG, Count, Field, Figures, GOLD, MoneyChart, Note, useCalc, Verdict, WHITE, Workbench } from "./kit";

const TARGETS = [5_000_000, 10_000_000, 20_000_000, 50_000_000];
const SPECS = {
  target: { label: "The target", min: TARGETS[0], max: TARGETS[3], step: 1, start: 10_000_000, prefix: "₹" },
  "in-sip": { label: "You put away every month", min: 1_000, max: 300_000, step: 1_000, start: 25_000, prefix: "₹", wide: true, help: "You can type 25k or 1L." },
  "in-ret": { label: "Return you assume, if invested", min: 6, max: 15, step: 0.5, start: 12, unit: "% a year", help: "An assumption, not a promise. Some years will be negative." },
  "in-start": { label: "Already saved", min: 0, max: 20_000_000, step: 100_000, start: 0, prefix: "₹", wide: true },
};
const SAVINGS = 3;
const INFLATION = 0.06;
const FAR = 1200;

const yearsText = (m: number) => {
  if (m > FAR) return "100+ years";
  const y = m / 12;
  const n = y >= 10 ? String(Math.round(y)) : y.toFixed(1).replace(/\.0$/, "");
  return `${n} ${n === "1" ? "year" : "years"}`;
};

export function CrorepatiCalculator() {
  const calc = useCalc("calc-crorepati", SPECS);
  const { v, field, set } = calc;
  // Links can carry any number; the page offers four.
  const target = TARGETS.find((t) => t >= v.target) ?? TARGETS[3];
  const [sip, ret] = [v["in-sip"], v["in-ret"]];
  const start = v["in-start"];
  const there = start >= target;
  const invested = monthsTo(target, sip, ret, start);
  const saved = monthsTo(target, sip, SAVINGS, start);
  const goal = `₹${shortINR(target)}`;
  // The date depends on today, so it is filled in by the reader's browser, not at build time.
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);
  const when = today && invested <= FAR ? new Date(today.getFullYear(), today.getMonth() + Math.round(invested), 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : "";

  const span = Math.max(1, Math.ceil(Math.min(invested, FAR) / 12));
  const rows = useMemo(() => Array.from({ length: span + 1 }, (_, y) => ({ x: y, invested: balanceAfter(y * 12, sip, ret, start), savings: balanceAfter(y * 12, sip, SAVINGS, start) })), [span, sip, ret, start]);
  const legs = [0.25, 0.5, 0.75, 1].map((f, i, all) => monthsTo(target * f, sip, ret, start) - (i ? monthsTo(target * all[i - 1], sip, ret, start) : 0));
  const longest = Math.max(...legs);
  const sooner = (saved - invested) / 12;
  const buys = target / (1 + INFLATION) ** (invested / 12);
  const aim = target * (1 + INFLATION) ** (invested / 12);
  const y = invested / 12;

  return (
    <>
      <Workbench calc={calc} formLabel="Your road to the crore"
        fields={<>
          <div>
            <p id="target-label" className="font-semibold">The target</p>
            <ToggleGroup type="single" value={String(target)} onValueChange={(t) => t && set("target", Number(t))} aria-labelledby="target-label" className="mt-3 grid w-full grid-cols-4 gap-1 rounded-lg bg-muted p-1">
              {TARGETS.map((t) => (
                <ToggleGroupItem key={t} value={String(t)} className="num h-11 min-w-0 rounded-md px-1 text-[16px] font-semibold text-muted-foreground data-[state=on]:bg-foreground data-[state=on]:text-white">₹{shortINR(t)}</ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          {(["in-sip", "in-ret", "in-start"] as const).map((k) => <Field key={k} {...field(k)} />)}
        </>}
        label={there ? "The target" : `${goal}, if invested, takes`}
        short={there ? "Reached" : yearsText(invested)}
        answer={there ? <p className={BIG}>Reached</p> : invested > FAR ? <p className={BIG}>100+ years</p> : <Count value={y >= 10 ? Math.round(y) : Number(y.toFixed(1))} suffix={y.toFixed(1) === "1.0" ? " year" : " years"} className={BIG} />}>
        {there ? <Verdict id="there" title={`You already have ${goal}`}>Pick a larger target to see the next stretch.</Verdict> : <>
          <Figures items={[
            { label: `Invested, at ${ret}%`, value: when || yearsText(invested), line: GOLD },
            { label: `Savings account, at ${SAVINGS}%`, value: yearsText(saved), line: WHITE },
          ]} />
          <Verdict id={sooner >= 1 ? "sooner" : "close"} title={sooner >= 1 ? `About ${Math.round(sooner)} ${Math.round(sooner) === 1 ? "year" : "years"} apart` : "Close together"}>
            {sooner >= 1 ? "The same money goes in every month on both roads. The difference is what it earns, and the investing road is the bumpier one." : "Over a short stretch, what you put in matters far more than what it earns."}
          </Verdict>
          <MoneyChart rows={rows} tick={(x) => (x === 0 ? "Today" : `Year ${x}`)}
            lines={[{ key: "invested", name: "Invested", color: GOLD, fill: 0.42 }, { key: "savings", name: "Savings account", color: WHITE }]}
            summary={`Chart over ${span} years. Invested, the money reaches ${goal} in ${yearsText(invested)}. In a savings account it is at ₹${shortINR(rows[span].savings)} by then.`} />
          <Note>An illustration. The savings road assumes {SAVINGS}% a year; real rates vary. Markets never move in a straight line.</Note>
        </>}
      </Workbench>
      {!there && invested <= FAR && (
        <Band title="The first quarter is the slowest"
          text={<><p>At the start, nearly all the growth is your own money going in. Later, the money itself does more of the work. If the first stretch feels long, nothing is wrong.</p>
            <p><strong className="text-foreground">What the poster leaves out:</strong> at 6% inflation, {goal} will buy then what <strong className="text-foreground">₹{shortINR(buys)}</strong> buys today. To arrive with today&apos;s {goal} of buying power, you would aim for <strong className="text-foreground">₹{shortINR(aim)}</strong>.</p></>}>
          <div className="space-y-7">
            {["First quarter", "Second quarter", "Third quarter", "Last quarter"].map((name, i) => (
              <Bar key={name} strong={i === 0} label={name} note={`to ₹${shortINR((target * (i + 1)) / 4)}`} value={legs[i] <= 0 ? "Done" : yearsText(legs[i])} share={(legs[i] / longest) * 100} />
            ))}
          </div>
        </Band>
      )}
    </>
  );
}
