"use client";

import { Check, ChevronDown, Plus, Printer, Trash2 } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { shortINR, track } from "@/lib/format";
import { type Goal, type GoalType, monthlySpend, packPlan, type Plan, readPlan, settle, START, unpackPlan, workOut } from "@/lib/full-plan";
import { cn } from "@/lib/utils";
import { Band, Bar, BIG, Choice, Field, type FieldSpec, Figures, GOLD, MoneyChart, MoreFields, Note, Rupees, Verdict, WHITE, Workbench } from "./kit";

const STORE = "ttot-planner-v3";
const TOP = 1e10;
const money = (label: string, help?: string): FieldSpec => ({ label, min: 0, max: TOP, step: 1000, start: 0, prefix: "₹", help, plain: true });
const count = (label: string, unit: string, min: number, max: number, help?: string): FieldSpec => ({ label, min, max, step: 1, start: min, unit, help, plain: true });
const rate = (label: string, max: number, help?: string): FieldSpec => ({ label, min: 0, max, step: 0.5, start: 0, unit: "% a year", help, plain: true });
const pct = (n: number) => Math.round(n * 1000) / 10;
const years = (n: number) => `${n} year${n === 1 ? "" : "s"}`;

const KIND: Record<GoalType, string> = { retirement: "Retirement", education: "Education", home: "Home", car: "Car", vacation: "Holiday", emergency: "Emergency fund", custom: "Your own goal" };
const ADD: { type: GoalType; name: string; target: number; years: number; must: boolean }[] = [
  { type: "retirement", name: "Retirement", target: 0, years: 25, must: true },
  { type: "emergency", name: "Emergency fund", target: 0, years: 2, must: true },
  { type: "education", name: "Child's education", target: 5_000_000, years: 15, must: true },
  { type: "home", name: "Home down payment", target: 3_000_000, years: 5, must: false },
  { type: "car", name: "Car", target: 1_500_000, years: 4, must: false },
  { type: "vacation", name: "Holiday", target: 300_000, years: 2, must: false },
  { type: "custom", name: "New goal", target: 1_000_000, years: 5, must: false },
];

/** "Help me work it out": a few plain questions that end in one figure. */
type Sizer = { fields: (FieldSpec & { key: string })[]; cost: (v: Record<string, number>, p: Plan) => number; years?: (v: Record<string, number>) => number; hint: string };
const ask = (key: string, spec: FieldSpec, start: number) => ({ ...spec, key, start });
const SIZERS: Partial<Record<GoalType, Sizer>> = {
  education: {
    fields: [ask("fee", money("Fees for one year, today"), 500_000), ask("length", count("Length of the course", "years", 1, 8), 4), ask("now", count("Your child's age now", "years", 0, 25), 3), ask("at", count("Starts college at", "years", 15, 30), 18)],
    cost: (v) => v.fee * v.length, years: (v) => Math.min(30, Math.max(1, v.at - v.now)), hint: "Look up this year's fee on the college's own site, and add living costs if they would stay away from home.",
  },
  home: { fields: [ask("price", money("Price of the home, today"), 15_000_000), ask("share", { ...rate("You pay upfront", 100), unit: "%" }, 20)], cost: (v) => (v.price * v.share) / 100, hint: "Stamp duty and registration come on top, and differ by state." },
  vacation: { fields: [ask("trip", money("Cost of one trip, today"), 300_000), ask("trips", count("How many trips", "", 1, 20), 1)], cost: (v) => v.trip * v.trips, hint: "Travel, stay, visas and food, for everyone going." },
  emergency: { fields: [ask("months", count("Months of bills to cover", "", 1, 24), 6)], cost: (v, p) => Math.round(v.months * monthlySpend(p)), hint: "Six months is a common starting point. More if your income is uneven." },
};

export function FullPlan() {
  const [plan, setPlan] = useState<Plan>(() => settle(START));
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    // A shared link carries the plan after the #, which browsers never send to a server.
    const shared = location.hash.match(/#p=([A-Za-z0-9+/=_-]+)/);
    let from = "blank";
    let found = shared ? unpackPlan(shared[1]) : null;
    if (found) from = "url";
    else {
      for (const key of [STORE, "ttot-planner-v2", "ttot-planner-v1"]) {
        try { const raw = localStorage.getItem(key); if (raw) found = readPlan(JSON.parse(raw)); } catch { /* private mode, or a damaged save */ }
        if (found) { from = "storage"; break; }
      }
    }
    if (shared) window.history.replaceState(null, "", location.pathname);
    if (found) setPlan(found);
    setReady(true);
    track("tool_open", { tool: "calc-plan", state: from });
  }, []);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => { try { localStorage.setItem(STORE, JSON.stringify(plan)); } catch { /* private mode */ } }, 300);
    return () => clearTimeout(t);
  }, [plan, ready]);

  const put = (part: Partial<Plan>) => setPlan((p) => settle({ ...p, ...part }));
  const putGoal = (id: string, part: Partial<Goal>) => setPlan((p) => settle({ ...p, goals: p.goals.map((g) => (g.id === id ? { ...g, ...part } : g)) }));
  const add = (a: (typeof ADD)[number]) => {
    const id = `g${Math.max(0, ...plan.goals.map((g) => Number(g.id.slice(1)) || 0)) + 1}`;
    const target = a.type === "emergency" ? Math.round(monthlySpend(plan) * 6) : a.target;
    setPlan((p) => settle({ ...p, goals: [...p.goals, { id, type: a.type, name: a.name, target, years: a.years, must: a.must, allocated: 0, sip: 0, inf: null, mult: 25 }] }));
    setOpen(id);
  };

  const w = workOut(plan);
  const gap = w.need - w.free;
  const amount = (key: "income" | "pot" | "expHousehold" | "expEmi" | "expYearly" | "expInsurance" | "termCover" | "healthCover", label: string, help?: string) =>
    <Field spec={money(label, help)} value={plan[key]} onChange={(n) => put({ [key]: n })} />;
  const percent = (key: "ret" | "retMid" | "retShort" | "inf" | "salaryGrowth", label: string, max: number) =>
    <Field spec={rate(label, max)} value={pct(plan[key])} onChange={(n) => put({ [key]: n / 100 })} />;

  const verdict = {
    empty: { title: "Ready when you are", text: "Add the first thing you are saving for, and the monthly figure appears here." },
    nothing: { title: "Every rupee is already spoken for", text: "This isn't a no, it's a start-here. A little room on the spending side comes first, and the goals get easier from there." },
    fits: { title: "It fits", text: `Every goal is covered, with ₹${shortINR(w.free - w.need)} a month to spare. The hard part now is keeping it going.` },
    close: { title: "A stretch, but close", text: `You are ₹${shortINR(gap)} a month short. One small change below would close it.` },
    far: { title: "Too much at once, for now", text: `The goals ask for ₹${shortINR(gap)} a month more than you have. This isn't a no, it's a not-like-this. More time or a smaller target on one goal often does more than trimming them all.` },
  }[w.state];

  const flexible = w.flexible.filter((f) => f.fits).map((f) => f.name);
  const waiting = w.flexible.filter((f) => !f.fits).map((f) => f.name);
  const termRule = plan.income * 12 * 12;
  const last = w.rows.at(-1);
  const biggest = Math.max(1, ...w.goals.map((g) => g.sip));

  return (
    <>
      <Workbench calc={{ tool: "calc-plan", link: () => `${location.origin}${location.pathname}#p=${packPlan(plan)}` }} formLabel="Your plan" label="All your goals together need, every month"
        short={<>₹{shortINR(w.need)}</>} answer={<Rupees value={w.need} className={BIG} />}
        fields={<>
          <h2 className="text-2xl font-bold tracking-tight">Your money today</h2>
          {amount("income", "Monthly take-home")}
          {amount("pot", "Savings so far", "What you could put towards these goals.")}
          <Field spec={count("Your age", "years", 18, 79)} value={plan.age} onChange={(n) => put({ age: Math.round(n) })} />
          <Field spec={count("Retire at", "years", plan.age + 1, 90)} value={plan.retireAge} onChange={(n) => put({ retireAge: Math.round(n) })} />
          <h2 className="border-t border-border pt-6 text-2xl font-bold tracking-tight">What goes out</h2>
          {amount("expHousehold", "Household, a month", "Rent, groceries, school fees, fuel.")}
          {amount("expEmi", "Loan EMIs, a month")}
          {plan.expEmi > 0 && <Field spec={count("Biggest EMI ends in", "years", 0, 30, "Leave at 0 to skip.")} value={plan.emiEndYears} onChange={(n) => put({ emiEndYears: Math.round(n) })} />}
          {amount("expYearly", "Yearly costs", "Travel, festivals, memberships.")}
          {amount("expInsurance", "Insurance, a year", "Life, health and vehicle premiums.")}
          <p className="num rounded-lg bg-muted px-4 py-3">You spend about <strong>₹{shortINR(w.spend)}</strong> a month. That leaves <strong>₹{shortINR(w.free)}</strong>.</p>

          <div className="border-t border-border pt-6">
            <h2 className="text-2xl font-bold tracking-tight">What are you saving for?</h2>
            <p className="mt-1 text-muted-foreground">Open a goal to change it.</p>
            {w.goals.length > 0 && (
              <ul className="mt-4 divide-y divide-border overflow-hidden rounded-xl border border-border">
                {w.goals.map((g) => (
                  <GoalRow key={g.goal.id} plan={plan} line={g} open={open === g.goal.id} onToggle={() => setOpen(open === g.goal.id ? null : g.goal.id)}
                    onChange={(part) => putGoal(g.goal.id, part)} onRemove={() => { setPlan((p) => ({ ...p, goals: p.goals.filter((x) => x.id !== g.goal.id) })); setOpen(null); }} />
                ))}
              </ul>
            )}
            <p className="mt-5 font-semibold">Add a goal</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {ADD.filter((a) => a.type !== "retirement" || !plan.goals.some((g) => g.type === "retirement")).map((a) => (
                <Button key={a.type} type="button" variant="outline" onClick={() => add(a)} className="h-11 px-3.5 text-[15px] font-semibold shadow-none"><Plus aria-hidden />{a.type === "custom" ? "Something else" : a.name}</Button>
              ))}
            </div>
            {(plan.pot > 0 || w.allocated > 0) && w.goals.length > 0 && (
              <p className={cn("num mt-5 rounded-lg bg-muted px-4 py-3", w.idle < 0 && "font-semibold text-[#c21b18]")}>
                {w.idle < 0 ? `The goals use ₹${shortINR(-w.idle)} more than the savings you have. Take a little back from one of them.`
                  : w.idle > 0 ? `₹${shortINR(w.idle)} of your savings has no goal yet. Open a goal to use it there.` : "All your savings are working towards a goal."}
              </p>
            )}
          </div>
          <MoreFields title="Growth and prices assumed">
            {percent("retShort", "Goals within 3 years", 30)}
            {percent("retMid", "3 to 7 years away", 30)}
            {percent("ret", "Over 7 years away", 30)}
            {percent("inf", "Prices rise", 20)}
            {percent("salaryGrowth", "Your salary grows", 30)}
            <p className="text-[14px] text-muted-foreground">All of these are assumptions, not promises. Education is set to rise 10% a year, homes 7% and cars 4%. You can change that inside each goal.</p>
          </MoreFields>
          <div className="border-t border-border pt-5">
            {clearing ? (
              <div role="alert" className="flex flex-wrap items-center gap-3">
                <span className="font-semibold">Clear every goal and number?</span>
                <Button type="button" variant="outline" className="h-11 shadow-none" onClick={() => { setPlan(settle(START)); setOpen(null); setClearing(false); }}>Yes, start again</Button>
                <Button type="button" variant="ghost" className="h-11" onClick={() => setClearing(false)}>Keep my plan</Button>
              </div>
            ) : <button type="button" onClick={() => setClearing(true)} className="min-h-11 font-semibold text-primary hover:underline">Start again</button>}
          </div>
        </>}>
        <div className="mt-6" aria-hidden>
          <div className="relative h-3 rounded-full bg-white/15">
            <div className="h-full rounded-full bg-marigold transition-[width] duration-300 ease-out" style={{ width: `${(100 * w.need) / Math.max(w.need, w.free, 1)}%` }} />
            <i className="absolute -inset-y-1.5 w-[3px] -translate-x-full rounded-full bg-white transition-[left] duration-300 ease-out" style={{ left: `${Math.max(1, (100 * w.free) / Math.max(w.need, w.free, 1))}%` }} />
          </div>
        </div>
        <Figures items={[{ label: "The goals need", value: `₹${shortINR(w.need)}`, line: GOLD }, { label: "You have left", value: `₹${shortINR(w.free)}`, line: WHITE }]} />
        <Verdict id={w.state} title={verdict.title}>{verdict.text}</Verdict>
        <div className="mt-4 max-w-[58ch] space-y-3 text-[#ded9cd] empty:hidden">
          {(w.state === "far" || w.state === "close") && w.mustNeed > w.free && <p>Your must-haves alone need ₹{shortINR(w.mustNeed)} a month. They are the place to start.</p>}
          {(w.state === "far" || w.state === "close") && w.mustNeed > 0 && w.mustNeed <= w.free && w.flexible.length > 0 && (
            <p>Your must-haves fit, at ₹{shortINR(w.mustNeed)} a month.{flexible.length > 0 && ` There is room for ${flexible.join(", ")} too.`}{waiting.length > 0 && ` ${waiting.join(", ")} would have to wait.`}</p>
          )}
          {w.existing > 0 && <p>You already invest ₹{shortINR(w.existing)} of this, so the new money needed is ₹{shortINR(w.need - w.existing)} a month.</p>}
          {w.need > 0 && w.rising < w.need * 0.97 && <p>Raise it {pct(plan.salaryGrowth)}% every year and you could begin at ₹{shortINR(w.rising)} a month for the same goals.</p>}
          {plan.emiEndYears > 0 && plan.expEmi > 0 && <p>In about {years(plan.emiEndYears)} your ₹{shortINR(plan.expEmi)} EMI ends and frees more.</p>}
        </div>
        {last && <MoneyChart rows={w.rows} tick={(x) => (x === 0 ? "Today" : `Year ${x}`)} lines={[{ key: "total", name: "Saved so far", color: GOLD, fill: 0.35 }]} summary={`Money saved across all goals, year by year, over ${last.x} years. It falls when a goal is paid for.`} />}
        <Note>{last ? "Each drop is a goal being paid for, which is the point. " : ""}On steady returns, which are assumptions and not promises.</Note>
      </Workbench>

      {w.goals.length > 0 && (
        <Band title="Where the monthly money goes" text={<>
          <p>Prices rise, so each goal is worked out at what it will cost by then, not what it costs today.</p>
          <p>Goals that are close assume lower growth, because money needed soon has little time to recover from a fall.</p>
          <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline print:hidden"><Printer aria-hidden className="size-5" />Print or save as PDF</button>
        </>}>
          <div className="space-y-6">
            {[...w.goals].sort((a, b) => a.goal.years - b.goal.years).map((g) => (
              <Bar key={g.goal.id} label={g.goal.name || KIND[g.goal.type]} note={`in ${years(g.goal.years)}`} value={`₹${shortINR(g.sip)}`} share={(100 * g.sip) / biggest} strong={g.goal.must}
                under={`₹${shortINR(g.goal.target)} today, about ₹${shortINR(g.future)} by then. Assumes ${pct(g.rate)}% growth.${g.existing > 0 ? ` You already put in ₹${shortINR(g.existing)}.` : ""}`} />
            ))}
            {w.goals.some((g) => g.goal.must) && w.flexible.length > 0 && <p className="text-[15px] text-muted-foreground">Darker bars are must-haves.</p>}
          </div>
        </Band>
      )}

      {(w.state === "far" || w.state === "close") && (
        <section className="shell pt-16">
          <h2 className="text-3xl font-bold tracking-tight">What would make it fit</h2>
          <p className="mt-3 max-w-[60ch] text-muted-foreground">{w.moves.length ? "The three single changes that free the most each month. They show the size of each, not which to choose." : "The goals are already lean. This gap closes from the earning or spending side."}</p>
          <ul className="mt-6 border-t border-border">
            {w.moves.map((m) => (
              <li key={m.goal.id + m.kind} className="flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-border py-4">
                <span className="text-lg">{m.kind === "later" ? <>Give <strong>{m.goal.name}</strong> 5 more years</> : <>Aim 25% lower on <strong>{m.goal.name}</strong></>}</span>
                <span className="num text-lg font-bold">frees ₹{shortINR(m.frees)} a month</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="shell grid gap-10 pt-16 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div>
          <h2 className="text-3xl leading-tight font-bold tracking-tight">Would the plan survive a bad year?</h2>
          <p className="mt-4 max-w-[46ch] text-muted-foreground">A hospital bill or a lost income can undo years of saving. Put in the cover you have and compare it with two common rules of thumb. They are starting points, not a measure of what your family needs.</p>
        </div>
        <form onSubmit={(e) => e.preventDefault()} aria-label="Your insurance" className="space-y-8">
          <div>{amount("termCover", "Term life cover you have")}<CoverNote ok={termRule > 0 && plan.termCover >= termRule} rule={`12 times yearly income, about ₹${shortINR(termRule)} for you`} /></div>
          <div>{amount("healthCover", "Family health cover you have")}<CoverNote ok={plan.healthCover >= 1_000_000} rule="₹10 lakh for a family" /></div>
        </form>
      </section>
    </>
  );
}

function CoverNote({ ok, rule }: { ok: boolean; rule: string }) {
  return <p className="num mt-2 flex items-start gap-2 text-[16px] text-muted-foreground">{ok && <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-[#1b7a50]" />}<span>{ok ? "At or above" : "Below"} the rule of thumb: {rule}.</span></p>;
}

type LineOf = ReturnType<typeof workOut>["goals"][number];
function GoalRow({ plan, line, open, onToggle, onChange, onRemove }: { plan: Plan; line: LineOf; open: boolean; onToggle: () => void; onChange: (part: Partial<Goal>) => void; onRemove: () => void }) {
  const id = useId();
  const g = line.goal;
  const retirement = g.type === "retirement";
  return (
    <li>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle} className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted">
          <span className="min-w-0 flex-1"><span className="block truncate text-lg font-bold">{g.name || KIND[g.type]}</span><span className="num block text-[15px] font-normal text-muted-foreground">₹{shortINR(g.target)} in {years(g.years)}</span></span>
          <span className="num text-right leading-tight"><strong className="block text-lg">₹{shortINR(line.sip)}</strong><span className="text-[14px] font-normal text-muted-foreground">a month</span></span>
          <ChevronDown aria-hidden className={cn("size-5 shrink-0 text-primary transition-transform duration-200", open && "rotate-180")} />
        </button>
      </h3>
      <div id={id} hidden={!open} className="space-y-5 border-t border-border px-4 pt-5 pb-4">
        {open && <>
          <div className="flex items-center justify-between gap-4">
            <label htmlFor={`${id}-name`} className="font-semibold">Name</label>
            <Input id={`${id}-name`} value={g.name} maxLength={80} onChange={(e) => onChange({ name: e.target.value })} className="h-11 w-0 max-w-56 min-w-0 flex-1 text-base shadow-none md:text-base" />
          </div>
          {retirement ? <>
            <p className="text-muted-foreground">Worked out from your ages and spending above, leaving out EMIs.</p>
            <Field spec={count("Years of spending to save", "", 10, 40, "25 is a common rule of thumb. Higher is safer.")} value={g.mult} onChange={(n) => onChange({ mult: Math.round(n) })} />
          </> : <>
            <Field spec={money("Cost today")} value={g.target} onChange={(n) => onChange({ target: n })} />
            {SIZERS[g.type] && <SizeIt key={g.id} sizer={SIZERS[g.type] as Sizer} plan={plan} onUse={onChange} />}
            <Field spec={count("How far away", "years", 0, 40)} value={g.years} onChange={(n) => onChange({ years: Math.round(n) })} />
          </>}
          <Field spec={rate("Its price rises", 20)} value={pct(line.rise)} onChange={(n) => onChange({ inf: n / 100 })} />
          <Field spec={money("Use from savings")} value={g.allocated} onChange={(n) => onChange({ allocated: n })} />
          <Field spec={money("SIP already running")} value={g.sip} onChange={(n) => onChange({ sip: n })} />
          <Choice label="How firm is it?" value={g.must ? 1 : 0} onChange={(n) => onChange({ must: n === 1 })} options={[{ value: 1, label: "Must-have" }, { value: 0, label: "Flexible" }]} />
          <button type="button" onClick={onRemove} className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#c21b18] hover:underline"><Trash2 aria-hidden className="size-4" />Remove this goal</button>
        </>}
      </div>
    </li>
  );
}

function SizeIt({ sizer, plan, onUse }: { sizer: Sizer; plan: Plan; onUse: (part: Partial<Goal>) => void }) {
  const [v, setV] = useState(() => Object.fromEntries(sizer.fields.map((f) => [f.key, f.start])));
  const cost = Math.round(sizer.cost(v, plan));
  const when = sizer.years?.(v);
  return (
    <details className="group rounded-lg bg-muted px-4">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-semibold text-primary [&::-webkit-details-marker]:hidden">Help me work it out<span aria-hidden className="text-2xl leading-none font-normal transition-transform duration-200 group-open:rotate-45">+</span></summary>
      <div className="space-y-4 pt-1 pb-4 [&_input]:bg-white">
        {sizer.fields.map((f) => <Field key={f.key} spec={f} value={v[f.key]} onChange={(n) => setV((o) => ({ ...o, [f.key]: n }))} />)}
        <p className="text-[14px] text-muted-foreground">{sizer.hint}</p>
        <Button type="button" onClick={() => onUse(when === undefined ? { target: cost } : { target: cost, years: when })} className="num h-12 w-full text-base font-semibold">Use ₹{shortINR(cost)}{when !== undefined && ` in ${years(when)}`}</Button>
      </div>
    </details>
  );
}
