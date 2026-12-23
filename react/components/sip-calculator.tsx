"use client";

import NumberFlow from "@number-flow/react";
import { curveLinear } from "d3-shape";
import { Check, Link2 } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Area } from "@/components/charts/area";
import { AreaChart } from "@/components/charts/area-chart";
import { Grid } from "@/components/charts/grid";
import { ChartTooltip } from "@/components/charts/tooltip";
import { XAxis } from "@/components/charts/x-axis";
import { YAxis } from "@/components/charts/y-axis";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { inr, shortINR, track } from "@/lib/format";
import { parseAmount, sipCorpus, totalPaidIn } from "@/lib/sip";

/** Keys match the old page's slider ids, so links people have already shared still open correctly. */
const FIELDS = {
  "in-sip": { label: "Monthly SIP", min: 500, max: 200_000, step: 500, start: 10_000, prefix: "₹", unit: "", help: "" },
  "in-age": { label: "Your age today", min: 1, max: 65, step: 1, start: 30, prefix: "", unit: "years", help: "" },
  "in-stop": { label: "Stop at age", min: 2, max: 80, step: 1, start: 60, prefix: "", unit: "years", help: "" },
  "in-ret": { label: "Return you assume", min: 4, max: 18, step: 0.5, start: 12, prefix: "", unit: "% a year", help: "An assumption, not a promise. Slide it down to see how much rests on it." },
  "in-step": { label: "Raise it every year by", min: 0, max: 15, step: 1, start: 0, prefix: "", unit: "%", help: "Many people raise their SIP when their salary goes up." },
} as const;
type Key = keyof typeof FIELDS;
type State = Record<Key, number>;
const KEYS = Object.keys(FIELDS) as Key[];
const START = Object.fromEntries(KEYS.map((k) => [k, FIELDS[k].start])) as State;
const STORE = "tot:tool:/calc-sip.html";

const clamp = (k: Key, v: number) => Math.min(FIELDS[k].max, Math.max(FIELDS[k].min, v));
function merge(source: Record<string, unknown>): State {
  const s = { ...START };
  for (const k of KEYS) {
    const v = Number(source[k]);
    if (source[k] != null && source[k] !== "" && Number.isFinite(v)) s[k] = clamp(k, v);
  }
  return s;
}
const query = (s: State) => `?${new URLSearchParams(KEYS.map((k) => [k, String(s[k])]))}`;

function Field({ k, value, onChange }: { k: Key; value: number; onChange: (v: number) => void }) {
  const f = FIELDS[k];
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="font-semibold">{f.label}</label>
        <span className="flex items-center gap-2">
          {f.prefix && <span className="text-muted-foreground">{f.prefix}</span>}
          <Input id={id} value={draft ?? inr(value, 1)} inputMode={k === "in-sip" ? "text" : "decimal"} autoComplete="off"
            aria-describedby={f.help ? `${id}-help` : undefined}
            onFocus={(e) => { setDraft(inr(value, 1)); e.target.select(); }}
            onChange={(e) => { setDraft(e.target.value); const n = parseAmount(e.target.value); if (n !== null) onChange(clamp(k, n)); }}
            onBlur={() => setDraft(null)} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
            className={`num h-11 text-right text-lg font-bold shadow-none md:text-lg ${k === "in-sip" ? "w-32" : "w-[72px]"}`} />
          {f.unit && <span className="text-[15px] whitespace-nowrap text-muted-foreground">{f.unit}</span>}
        </span>
      </div>
      <Slider value={[value]} min={f.min} max={f.max} step={f.step} onValueChange={([v]) => onChange(v)} aria-label={f.label}
        className="mt-2 h-11 [&_[data-slot=slider-range]]:bg-primary [&_[data-slot=slider-thumb]]:size-6 [&_[data-slot=slider-thumb]]:border-[6px] [&_[data-slot=slider-thumb]]:border-primary [&_[data-slot=slider-thumb]]:bg-white [&_[data-slot=slider-track]]:bg-[#d9d7d1]" />
      {f.help && <p id={`${id}-help`} className="text-[14px] text-muted-foreground">{f.help}</p>}
    </div>
  );
}

/** A big rupee figure whose digits roll to the new value. */
function Rupees({ value, className }: { value: number; className?: string }) {
  const [n, unit] = value >= 1e7 ? [value / 1e7, " Cr"] : value >= 1e5 ? [value / 1e5, " L"] : [value, ""];
  return <NumberFlow value={n} locales="en-IN" prefix="₹" suffix={unit} format={{ maximumFractionDigits: unit ? 2 : 0 }} className={className} willChange />;
}

export function SipCalculator() {
  const [s, setS] = useState<State>(START);
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const [answerSeen, setAnswerSeen] = useState(true);
  const answer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const url = Object.fromEntries(new URLSearchParams(location.search));
    let from = "blank";
    if (KEYS.some((k) => k in url)) { setS(merge(url)); from = "url"; }
    else {
      try {
        const saved = localStorage.getItem(STORE);
        if (saved) { setS(merge(JSON.parse(saved))); from = "storage"; }
      } catch { /* private mode */ }
    }
    setReady(true);
    track("tool_open", { tool: "calc-sip", state: from });
  }, []);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      if (KEYS.every((k) => s[k] === START[k]) && !location.search) return;
      window.history.replaceState(null, "", location.pathname + query(s));
      try { localStorage.setItem(STORE, JSON.stringify(s)); } catch { /* private mode */ }
    }, 400);
    return () => clearTimeout(t);
  }, [s, ready]);

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setAnswerSeen(e.isIntersecting), { rootMargin: "0px 0px -72px" });
    if (answer.current) seen.observe(answer.current);
    return () => seen.disconnect();
  }, []);

  const age = s["in-age"];
  const stop = s["in-stop"];
  const years = Math.max(stop - age, 0);
  const plan = useMemo(() => {
    const [monthly, ret, step] = [s["in-sip"], s["in-ret"] / 100, s["in-step"] / 100];
    const at = (y: number) => ({ worth: sipCorpus(monthly, y, ret, step), paid: totalPaidIn(monthly, y, step) });
    return {
      now: at(years), five: at(years + 5), ten: at(years + 10),
      line: Array.from({ length: years + 1 }, (_, y) => ({ date: new Date(2000 + y, 0, 1), age: age + y, ...at(y) })),
    };
  }, [s, years, age]);

  const set = (k: Key) => (v: number) => setS((old) => ({ ...old, [k]: v }));
  const share = async () => {
    const url = location.origin + location.pathname + query(s);
    const native = typeof navigator.share === "function";
    track("tool_share", { tool: "calc-sip", method: native ? "web_share" : "clipboard", placement: "inline" });
    try {
      if (native) { await navigator.share({ title: document.title, url }); return; }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* the reader closed the share sheet */ }
  };

  // Nobody starts investing before they are born: for a young age the extra years go on the end.
  const more = (n: number) => (age - n >= FIELDS["in-age"].min ? `Start ${n} years sooner` : `Run ${n} years longer`);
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
  const tickLabels = plan.line.map((p) => `Age ${p.age}`);

  return (
    <>
      <div className="shell grid gap-6 pb-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
        <form onSubmit={(e) => e.preventDefault()} aria-label="Your SIP" className="order-2 space-y-5 rounded-xl border border-border bg-background p-6 sm:p-8 lg:order-1">
          {KEYS.map((k) => <Field key={k} k={k} value={s[k]} onChange={set(k)} />)}
        </form>

        <div ref={answer} className="on-ink order-1 flex flex-col rounded-xl bg-foreground p-6 text-white sm:p-8 lg:order-2">
          {years > 0 ? (
            <>
              <div className="flex items-start justify-between gap-4">
                <p className="text-lg text-[#c9c3b5]">At {stop}, you could have</p>
                <Button type="button" variant="outline" onClick={share} className="h-10 border-white/30 bg-transparent px-3.5 text-[15px] font-semibold text-white shadow-none hover:bg-white/10 hover:text-white">
                  {copied ? <Check aria-hidden /> : <Link2 aria-hidden />}{copied ? "Link copied" : "Share"}
                </Button>
              </div>
              <Rupees value={plan.now.worth} className="num mt-1 text-[clamp(48px,7.4vw,84px)] leading-none font-bold tracking-[-0.04em]" />
              <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
                <div><dt className="flex items-center gap-2 text-[15px] text-[#c9c3b5]"><i aria-hidden className="h-[3px] w-5 rounded-full bg-white" />You put in</dt><dd className="num text-xl font-bold">₹{shortINR(plan.now.paid)}</dd></div>
                <div><dt className="flex items-center gap-2 text-[15px] text-[#c9c3b5]"><i aria-hidden className="h-[3px] w-5 rounded-full bg-marigold" />Growth adds</dt><dd className="num text-xl font-bold">₹{shortINR(Math.max(0, plan.now.worth - plan.now.paid))}</dd></div>
              </dl>
              <div className="mt-4 h-[240px] sm:h-[300px]" role="img"
                aria-label={`Chart from age ${age} to ${stop}. You put in ₹${shortINR(plan.now.paid)} and it grows to ₹${shortINR(plan.now.worth)}.`}>
                <AreaChart data={plan.line} aspectRatio="auto" style={{ height: "100%" }} animationDuration={700} margin={{ top: 12, right: 12, bottom: 34, left: 60 }}>
                  <Grid strokeDasharray="" fadeHorizontal={false} numTicksRows={4} />
                  <Area dataKey="worth" stroke="var(--marigold)" fill="var(--marigold)" fillOpacity={0.42} gradientToOpacity={0.08} strokeWidth={2.5} curve={curveLinear} showHighlight={false} />
                  <Area dataKey="paid" stroke="#ffffff" fill="#1a1813" fillOpacity={0.55} gradientToOpacity={0.55} strokeWidth={2.5} curve={curveLinear} showHighlight={false} />
                  <XAxis numTicks={4} labels={tickLabels} />
                  <YAxis numTicks={4} formatValue={(v) => (v === 0 ? "0" : `₹${shortINR(v)}`)} />
                  <ChartTooltip showDatePill={false}
                    content={({ point }) => (
                      <div className="px-3.5 py-3 text-[14px] text-foreground">
                        <p className="mb-1 text-muted-foreground">Age {String(point.age)}</p>
                        <p className="flex justify-between gap-6">Worth <strong className="num">₹{shortINR(point.worth as number)}</strong></p>
                        <p className="flex justify-between gap-6">Put in <strong className="num">₹{shortINR(point.paid as number)}</strong></p>
                      </div>
                    )} />
                </AreaChart>
              </div>
              <p className="mt-4 text-[14px] text-[#c9c3b5]">An illustration at {s["in-ret"]}% a year, an assumption, not a promise. Before tax and inflation.</p>
            </>
          ) : (
            <p className="my-auto text-2xl leading-snug font-bold">The stop age is {stop} and you are {age}, so there is no time for the money to grow. Move the stop age above {age}.</p>
          )}
        </div>
      </div>

      {years > 0 && (
        <section className="border-y border-border bg-muted">
          <div className="shell grid gap-10 py-16 lg:grid-cols-[5fr_7fr] lg:gap-16">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">What a few more years would add</h2>
              <p className="mt-4 max-w-[46ch] text-muted-foreground">{takeaway}</p>
            </div>
            <div className="space-y-7">
              {rows.map((r, i) => (
                <div key={r.label}>
                  <div className="flex items-baseline justify-between gap-4">
                    <span><strong>{r.label}</strong> <span className="num text-[15px] text-muted-foreground">{r.years} years</span></span>
                    <span className="num text-xl font-bold whitespace-nowrap">₹{shortINR(r.worth)}</span>
                  </div>
                  <div className="mt-2 h-3" aria-hidden>
                    <div className={`h-full origin-left rounded-r-[4px] transition-[width] duration-300 ease-out ${i === 0 ? "bg-primary" : "bg-[#8fb0e3]"}`} style={{ width: `${(r.worth / plan.ten.worth) * 100}%` }} />
                  </div>
                  {i > 0 && <p className="num mt-1.5 text-[15px] text-muted-foreground">₹{shortINR(r.worth - plan.now.worth)} more, for ₹{shortINR(r.paid - plan.now.paid)} more put in</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {years > 0 && !answerSeen && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-foreground text-white lg:hidden">
          <div className="shell flex h-[72px] items-center justify-between gap-4">
            <span className="text-[15px] text-[#c9c3b5]">At {stop}, you could have</span>
            <Rupees value={plan.now.worth} className="num text-2xl font-bold" />
          </div>
        </div>
      )}
    </>
  );
}
