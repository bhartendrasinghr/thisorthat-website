"use client";

import { ArrowRight, Check, Plus, Printer, Trash2 } from "lucide-react";
import { type CSSProperties, type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Field, type FieldSpec } from "@/components/calc/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { shortINR } from "@/lib/format";
import { type Account, behind, carryOut, changed, type Decision, dropGoal, EMPTY, type Goal, type Holding, MAX_YEARS, monthsTo, nextId, sample, usualGrowth, ways, work, workGoal, type Working } from "@/lib/my-goals";
import { cn } from "@/lib/utils";

const TOP = 1e10;
const money = (label: string, help?: string): FieldSpec => ({ label, min: 0, max: TOP, step: 1000, start: 0, prefix: "₹", help, plain: true });
const rate = (label: string, help?: string): FieldSpec => ({ label, min: 0, max: 20, step: 0.5, start: 0, unit: "% a year", help, plain: true });
const pct = (n: number) => Math.round(n * 1000) / 10;
const rs = (n: number) => `₹${shortINR(Math.round(n)).replace(" ", "\u00a0")}`;
const signedRs = (n: number) => `${n < 0 ? "−" : "+"}${rs(Math.abs(n))}`;
const link = "inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline";
const btn = "h-auto min-h-12 px-5 py-2.5 text-base font-semibold whitespace-normal";
const heading = "text-3xl leading-tight font-bold tracking-tight sm:text-[40px]";
const KINDS: { label: string; cost: number; ahead: number; rise: number; soon?: boolean }[] = [
  { label: "Emergency money", cost: 300_000, ahead: 1, rise: 0.06, soon: true }, { label: "Child’s education", cost: 2_500_000, ahead: 12, rise: 0.1 }, { label: "Home down payment", cost: 2_000_000, ahead: 5, rise: 0.07 },
  { label: "Retirement", cost: 20_000_000, ahead: 20, rise: 0.06 }, { label: "A trip", cost: 300_000, ahead: 2, rise: 0.06 }, { label: "Something else", cost: 500_000, ahead: 5, rise: 0.06 },
];

/** Preview: the account lives in memory only. Nothing is sent, saved, or passed to analytics, and a refresh clears it. */
export function MyGoals() {
  const [now, setNow] = useState<Date | null>(null);
  const [account, setAccount] = useState<Account>(EMPTY);
  const [isSample, setIsSample] = useState(false);
  const top = useRef<HTMLHeadingElement>(null);
  const enter = (made: boolean) => { const d = new Date(); setAccount(made ? sample(d) : EMPTY); setIsSample(made); setNow(d); window.scrollTo(0, 0); };
  useEffect(() => { if (now) top.current?.focus({ preventScroll: true }); }, [now]);
  if (!now) return <Door onEnter={enter} />;
  return <Home top={top} now={now} a={account} set={setAccount} isSample={isSample} onLeave={() => { setNow(null); setAccount(EMPTY); window.scrollTo(0, 0); }} />;
}

function Door({ onEnter }: { onEnter: (made: boolean) => void }) {
  return (
    <>
      <section className="bg-tint">
        <div className="shell grid items-center gap-10 py-12 *:min-w-0 lg:grid-cols-[7fr_5fr] lg:gap-16 lg:py-20">
          <div>
            <h1 className="max-w-[13ch] text-[clamp(42px,6vw,72px)] leading-none font-bold tracking-[-0.04em]">Give every goal its own money</h1>
            <p className="mt-5 max-w-[48ch] text-lg text-[#3d3a32] sm:text-xl">Write down what you are saving for. Put the money you already have behind each goal. Then come back once a month and see how far each one has come.</p>
          </div>
          <div className="rounded-xl bg-background p-6 sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight">Log in to your goals</h2>
            <p className="mt-2 text-muted-foreground">You will log in with your email and a code we send you, so there is no password to remember. This isn’t switched on yet.</p>
            <Button type="button" onClick={() => onEnter(true)} className={cn(btn, "mt-6 w-full text-lg")}>Open a sample account<ArrowRight aria-hidden /></Button>
            <Button type="button" variant="outline" onClick={() => onEnter(false)} className={cn(btn, "mt-3 w-full shadow-none")}>Start with an empty one</Button>
          </div>
        </div>
      </section>
      <section className="shell py-16">
        <h2 className={heading}>What you can do inside</h2>
        <dl className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-3">
          {[["See all your goals together", "Each goal shows what it may cost by its year, and how much of that your money could cover."],
            ["Try a change before you make it", "Move the date, the price or the monthly amount, and see what each one does."],
            ["Check in once a month", "Update your balances. You will see how much came from your saving and how much from prices and interest."]].map(([t, d]) => (
            <div key={t} className="border-t-2 border-foreground pt-4"><dt className="text-xl font-bold">{t}</dt><dd className="mt-2 text-muted-foreground">{d}</dd></div>
          ))}
        </dl>
      </section>
    </>
  );
}

type Set = (f: (a: Account) => Account) => void;
function Home({ top, now, a, set, isSample, onLeave }: { top: React.RefObject<HTMLHeadingElement | null>; now: Date; a: Account; set: Set; isSample: boolean; onLeave: () => void }) {
  const [picked, setPicked] = useState<string | null>(a.goals[3]?.id ?? null);
  const [said, setSaid] = useState("");
  const [saved, setSaved] = useState("");
  const [fresh, setFresh] = useState<string | null>(null);
  const goals = [...a.goals].sort((x, y) => x.year - y.year).map((g) => ({ g, w: workGoal(a, g, now) }));
  const now2 = goals.find((x) => x.g.id === picked) ?? goals[0];
  const monthly = a.holdings.reduce((t, h) => t + h.monthly, 0);
  const total = a.holdings.reduce((t, h) => t + h.value, 0);
  const idle = behind(a, null);
  const add = (k: (typeof KINDS)[number]) => {
    const id = nextId("g", a.goals), year = now.getFullYear() + k.ahead;
    set((o) => ({ ...o, goals: [...o.goals, { id, name: k.label === "Something else" ? "New goal" : k.label, cost: k.cost, year, rise: k.rise, growth: usualGrowth(monthsTo(year, now)), soon: k.soon }] }));
    setPicked(id); setFresh(id); setSaved(""); setSaid(`${k.label} added. Fill in its details below.`);
  };
  return (
    <>
      <section className="bg-tint">
        <div className="shell py-10 sm:py-14">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 print:hidden">
            <p className="font-medium">{isSample ? "Sample account. The family and the numbers are made up." : "Your trial account. It clears when you close or refresh the page."}</p>
            <button type="button" onClick={onLeave} className={link}>Log out</button>
          </div>
          <h1 ref={top} tabIndex={-1} className="mt-4 text-[clamp(42px,6vw,72px)] leading-none font-bold tracking-[-0.04em] outline-none">Your goals</h1>
          {goals.length > 0 ? <>
            <p className="num mt-4 max-w-[56ch] text-lg text-[#3d3a32] sm:text-xl">You have <strong>{rs(total)}</strong> saved and put in <strong>{rs(monthly)}</strong> a month. Pick a goal to look closer.</p>
            <Road goals={goals} picked={now2.g.id} onPick={(id) => { setPicked(id); setFresh(null); setSaid(""); setSaved(""); }} />
          </> : <p className="mt-4 max-w-[56ch] text-lg text-[#3d3a32] sm:text-xl">Start with one goal. A rough price and a rough year are enough. You can change both later.</p>}
          <div className="mt-8 print:hidden">
            <p id="mg-add" className="font-semibold">Add a goal</p>
            <div role="group" aria-labelledby="mg-add" className="mt-2 flex flex-wrap gap-2">
              {KINDS.map((k) => <Button key={k.label} type="button" variant="outline" onClick={() => add(k)} disabled={a.goals.length >= 12} className="h-11 bg-background px-3.5 text-base font-semibold shadow-none"><Plus aria-hidden />{k.label}</Button>)}
            </div>
          </div>
          <p role="status" className="mt-3 font-semibold empty:hidden">{said}</p>
        </div>
      </section>

      {now2 && <GoalView key={now2.g.id} a={a} g={now2.g} w={now2.w} now={now} set={set} openEdit={fresh === now2.g.id} saved={saved} say={setSaved} onRemoved={() => { setPicked(null); setSaid(`${now2.g.name} removed. Its money is kept under “No goal yet”.`); top.current?.focus(); }} />}
      {a.decisions.length > 0 && <Decisions list={a.decisions} set={set} />}
      {a.goals.length > 0 && <Money a={a} idle={idle} set={set} />}
      {a.holdings.length > 0 && <CheckIn a={a} set={set} now={now} />}
      <section className="shell grid gap-10 py-16 lg:grid-cols-[7fr_5fr] lg:gap-16">
        <div>
          <h2 className={heading}>What the numbers leave out</h2>
          <p className="mt-4 max-w-[60ch] text-muted-foreground">Real returns go up and down, and some years are negative. These sums use one steady rate, which you choose. They leave out tax and costs. They are arithmetic on the numbers you typed, not a forecast and not advice.</p>
        </div>
        <div className="flex flex-col items-start gap-2 self-start print:hidden">
          {a.goals.length > 0 && <button type="button" onClick={() => window.print()} className={link}><Printer aria-hidden className="size-5" />Print this for your distributor or adviser</button>}
          <Sure ask="Delete every goal and number?" yes="Yes, delete it all" no="Keep them" onYes={onLeave}><Trash2 aria-hidden className="size-5" />Delete my account and everything in it</Sure>
        </div>
      </section>
    </>
  );
}

/** Every goal in order of its year. Each column's full height is that goal's price in its year. */
function Road({ goals, picked, onPick }: { goals: { g: Goal; w: Working }[]; picked: string; onPick: (id: string) => void }) {
  return (
    <>
      <ol className="mt-8 flex flex-col gap-3 lg:grid lg:grid-flow-col lg:auto-cols-fr">
        {goals.map(({ g, w }) => {
          const on = g.id === picked, scale = 100 / Math.max(1, w.share);
          const part = (n: number) => `${w.price > 0 ? (n / w.price) * scale : 0}%`;
          return (
            <li key={g.id} className="min-w-0">
              <button type="button" aria-pressed={on} onClick={() => onPick(g.id)}
                className={cn("flex h-full w-full flex-col rounded-xl border-2 bg-background p-4 text-left transition-colors", on ? "border-primary" : "border-transparent hover:border-foreground/30")}>
                <span className="flex w-full items-baseline justify-between gap-3 lg:block"><span className="num block text-base text-muted-foreground lg:order-first">{g.year}</span><span className="order-first block min-w-0 text-lg leading-tight font-bold break-words lg:mt-0.5 lg:min-h-[2.5em]">{g.name}</span></span>
                <span aria-hidden className="mt-3 flex h-4 w-full overflow-hidden rounded-md bg-[#dfe3ea] [print-color-adjust:exact] lg:h-52 lg:flex-col-reverse">
                  <i style={{ "--p": part(w.fromPot) } as CSSProperties} className="block w-(--p) bg-primary transition-all duration-300 motion-reduce:transition-none lg:h-(--p) lg:w-full" />
                  <i style={{ "--p": part(w.fromMonthly) } as CSSProperties} className="block w-(--p) bg-[#8fb0e3] transition-all duration-300 motion-reduce:transition-none lg:h-(--p) lg:w-full" />
                </span>
                <span className="num mt-3 block text-base"><strong>{rs(w.reach)}</strong> of {rs(w.price)}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-base text-[#3d3a32]">
        {[["bg-primary", "Money you have now, grown"], ["bg-[#8fb0e3]", "Money you will add each month, grown"], ["bg-[#dfe3ea]", "Not covered yet"]].map(([c, t]) => <li key={t} className="flex items-center gap-2"><i aria-hidden className={cn("size-3.5 rounded-sm border border-foreground/20 [print-color-adjust:exact]", c)} />{t}</li>)}
      </ul>
    </>
  );
}

function GoalView({ a, g, w, now, set, openEdit, saved, say, onRemoved }: { saved: string; a: Account; g: Goal; w: Working; now: Date; set: Set; openEdit: boolean; say: (s: string) => void; onRemoved: () => void }) {
  const id = useId();
  const mine = behind(a, g.id);
  const lower = work({ ...g, growth: Math.max(0, g.growth - 0.02) }, w.pot, w.monthly, now);
  const put = (part: Partial<Goal>) => set((o) => ({ ...o, goals: o.goals.map((x) => (x.id === g.id ? { ...x, ...part } : x)) }));
  const thisYear = now.getFullYear();
  return (
    <section aria-labelledby={id} className="shell grid gap-10 py-14 *:min-w-0 lg:grid-cols-2 lg:gap-14 sm:py-16">
      <div>
        <p className="num text-lg text-muted-foreground">By the end of {g.year}</p>
        <h2 id={id} className={cn(heading, "break-words")}>{g.name}</h2>
        <dl className="num mt-6 divide-y divide-border border-y border-border text-lg">
          {[["Price today", rs(g.cost)], [`Price in ${g.year}, if it rises ${pct(g.rise)}% a year`, rs(w.price)], [`Your money by then, if it grows ${pct(g.growth)}% a year`, rs(w.reach)], w.short > 0 ? ["Still to find", rs(w.short)] : ["Left over", rs(w.reach - w.price)]].map(([t, d]) => (
            <div key={t} className="flex items-baseline justify-between gap-6 py-3"><dt>{t}</dt><dd className="font-bold whitespace-nowrap">{d}</dd></div>
          ))}
        </dl>
        {w.months > 0 && w.reach > 0 && <p className="num mt-4 text-muted-foreground">If it grows {pct(Math.max(0, g.growth - 0.02))}% a year instead, you would have {rs(lower.reach)}.</p>}
        <h3 className="mt-8 text-xl font-bold">The money behind it</h3>
        {mine.length ? <ul className="mt-2 divide-y divide-border">{mine.map((h) => <li key={h.id} className="num flex flex-wrap items-baseline justify-between gap-x-6 py-2.5"><span className="min-w-0 break-words">{h.name}</span><span className="text-muted-foreground"><strong className="text-foreground">{rs(h.value)}</strong>{h.monthly > 0 && ` and ${rs(h.monthly)} a month`}</span></li>)}</ul>
          : <p className="mt-2 text-muted-foreground">Nothing yet. <a href="#mg-money" className="font-semibold text-primary underline underline-offset-4">Add what you have</a> and choose this goal for it.</p>}
        <details open={openEdit || undefined} className="group mt-6 border-t border-border print:hidden">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-semibold text-primary [&::-webkit-details-marker]:hidden">Edit this goal<span aria-hidden className="text-2xl leading-none font-normal transition-transform duration-200 group-open:rotate-45">+</span></summary>
          <div className="space-y-5 pb-4">
            <div className="flex items-center justify-between gap-4"><label htmlFor={`${id}-n`} className="font-semibold">Name</label><Input id={`${id}-n`} value={g.name} maxLength={60} onChange={(e) => put({ name: e.target.value })} onBlur={() => !g.name.trim() && put({ name: "Goal" })} className="h-11 w-0 max-w-60 min-w-0 flex-1 text-base shadow-none md:text-base" /></div>
            <Field spec={money("Price today")} value={g.cost} onChange={(n) => put({ cost: n })} />
            <YearPick label="Year you need it" value={g.year} from={Math.min(thisYear, g.year)} to={thisYear + MAX_YEARS} onChange={(year) => put({ year })} />
            <Field spec={rate("Its price rises")} value={pct(g.rise)} onChange={(n) => put({ rise: n / 100 })} />
            <Field spec={rate("Your money grows", "This is your assumption, not a promise. Try a lower number too.")} value={pct(g.growth)} onChange={(n) => put({ growth: n / 100 })} />
            <Sure ask={`Remove ${g.name}? Its money stays on your list.`} yes="Yes, remove it" no="Keep it" onYes={() => { set((o) => dropGoal(o, g.id)); onRemoved(); }}><Trash2 aria-hidden className="size-4" />Remove this goal</Sure>
          </div>
        </details>
      </div>
      <TryIt key={`${g.year}-${g.cost}-${g.rise}-${g.growth}-${w.pot}-${w.monthly}`} g={g} w={w} now={now} set={set} saved={saved} say={say} />
    </section>
  );
}

/** A place to test a change. Nothing moves in the plan until it is kept. */
function TryIt({ g, w, now, set, saved, say }: { saved: string; g: Goal; w: Working; now: Date; set: Set; say: (s: string) => void }) {
  const [t, setT] = useState({ year: g.year, cost: g.cost, monthly: w.monthly });
  const after = work({ ...g, year: t.year, cost: t.cost }, w.pot, t.monthly, now);
  const list = ways(g, w, now), thisYear = now.getFullYear();
  const touched = t.year !== g.year || t.cost !== g.cost || t.monthly !== w.monthly;
  const keep = () => {
    const delta = t.monthly - w.monthly;
    set((o) => ({
      ...o, goals: o.goals.map((x) => (x.id === g.id ? { ...x, year: t.year, cost: t.cost } : x)),
      // One open decision for each goal: a newer one replaces it.
      decisions: delta === 0 ? o.decisions : [...o.decisions.filter((d) => d.done || d.goalId !== g.id), { id: nextId("d", o.decisions), goalId: g.id, goal: g.name, delta, done: false }],
    }));
    say(delta === 0 ? `${g.name} updated.` : `Saved. The monthly amount for ${g.name} is on your to-do list below.`);
    setT({ year: t.year, cost: t.cost, monthly: w.monthly });
  };
  const top = Math.max(50_000, Math.ceil((w.monthly + w.more) / 10_000) * 15_000);
  return (
    <div className="self-start rounded-xl bg-muted p-6 sm:p-8 print:hidden">
      <h3 className="text-2xl font-bold tracking-tight">Try a change</h3>
      <p className="mt-1 text-muted-foreground">Your plan stays as it is until you save.</p>
      <div className="mt-6 space-y-5">
        <Field spec={{ label: "Each month", min: 0, max: top, typedMax: TOP, step: 500, start: 0, prefix: "₹" }} value={t.monthly} onChange={(n) => setT({ ...t, monthly: n })} />
        <Field spec={{ label: "Price today", min: 0, max: Math.max(100_000, g.cost * 2), typedMax: TOP, step: Math.max(1000, 10 ** Math.floor(Math.log10(Math.max(1, g.cost))) / 20), start: 0, prefix: "₹" }} value={t.cost} onChange={(n) => setT({ ...t, cost: n })} />
        <YearPick label="Year you need it" value={t.year} from={Math.min(thisYear, g.year)} to={thisYear + MAX_YEARS} onChange={(year) => setT({ ...t, year })} />
      </div>
      <div aria-live="polite" className="num mt-6 border-t border-foreground/20 pt-5 text-lg">
        <p>You would have <strong>{rs(after.reach)}</strong>. The price would be <strong>{rs(after.price)}</strong>.</p>
        <p className="mt-1 text-2xl font-bold">{after.short > 0 ? `${rs(after.short)} still to find` : `That covers it, with ${rs(after.reach - after.price)} left over`}</p>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button type="button" disabled={!touched} onClick={keep} className={btn}>Save this change</Button>
        {touched && <Button type="button" variant="ghost" onClick={() => setT({ year: g.year, cost: g.cost, monthly: w.monthly })} className={btn}>Undo</Button>}
      </div>
      <p role="status" className="mt-3 font-semibold empty:hidden">{!touched && saved}</p>
      {list.length > 0 && <>
        <h4 className="mt-8 text-lg font-bold">What would cover the gap</h4>
        <p className="mt-1 text-muted-foreground">Any one of these does it on your numbers. You can also mix them. Tap one to try it.</p>
        <ul className="mt-3 space-y-2">
          {list.map((x) => (
            <li key={x.kind}><button type="button" onClick={() => setT({ year: x.kind === "later" ? x.year : g.year, cost: x.kind === "smaller" ? x.cost : g.cost, monthly: x.kind === "more" ? x.monthly : w.monthly })}
              className="num flex min-h-12 w-full items-center justify-between gap-4 rounded-[10px] border border-input bg-background px-4 py-2.5 text-left font-semibold hover:border-primary hover:text-primary">
              {x.kind === "more" ? `Put in ${rs(x.by)} more a month` : x.kind === "later" ? `Wait ${x.by} more ${x.by === 1 ? "year" : "years"}` : `Bring today’s price down by ${rs(x.by)}`}<ArrowRight aria-hidden className="size-5 shrink-0" /></button></li>
          ))}
        </ul>
      </>}
    </div>
  );
}

function Decisions({ list, set }: { list: Decision[]; set: Set }) {
  return (
    <section aria-labelledby="mg-do" className="border-t border-border bg-[#fff0c2]">
      <div className="shell grid gap-8 py-14 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div><h2 id="mg-do" className={heading}>Your to-do list</h2><p className="mt-3 max-w-[44ch] text-[#3d3a32]">These are changes you chose. Make each one yourself, in the app you already use or with your own distributor. Tick it once it is done, and your plan will use the new amount.</p></div>
        <ul className="space-y-3">
          {list.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-background p-5">
              <span className="num min-w-0 text-lg break-words">Put in <strong>{rs(Math.abs(d.delta))} {d.delta > 0 ? "more" : "less"}</strong> a month for <strong>{d.goal}</strong></span>
              {d.done ? <span className="flex min-h-11 items-center gap-1.5 font-semibold text-[#1b7a50]"><Check aria-hidden className="size-5" />Done</span> : <span className="flex flex-wrap gap-2 print:hidden">
                <Button type="button" onClick={() => set((o) => carryOut(o, d.id))} className="h-11 px-4 text-base font-semibold">I’ve done this<span className="sr-only"> for {d.goal}</span></Button>
                <Button type="button" variant="ghost" onClick={() => set((o) => ({ ...o, decisions: o.decisions.filter((x) => x.id !== d.id) }))} className="h-11 px-3 text-base font-semibold">Remove<span className="sr-only"> the change for {d.goal}</span></Button></span>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const select = "h-11 w-full min-w-0 rounded-[10px] border border-input bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";
function Money({ a, idle, set }: { a: Account; idle: Holding[]; set: Set }) {
  const [form, setForm] = useState({ name: "", value: 0, monthly: 0, goalId: a.goals[0]?.id ?? "" });
  const [open, setOpen] = useState(a.holdings.length === 0);
  const [said, setSaid] = useState("");
  const put = (id: string, part: Partial<Holding>) => set((o) => ({ ...o, holdings: o.holdings.map((h) => (h.id === id ? { ...h, ...part } : h)) }));
  const goalFor = (value: string, onChange: (v: string) => void, label: string) => (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={select}><option value="">No goal yet</option>{a.goals.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
  );
  const add = (e: FormEvent) => {
    e.preventDefault();
    const name = form.name.trim() || "Savings";
    const goalId = a.goals.some((g) => g.id === form.goalId) ? form.goalId : null;
    set((o) => ({ ...o, holdings: [...o.holdings, { id: nextId("h", o.holdings), name, value: form.value, monthly: form.monthly, goalId, last: form.value, added: 0 }] }));
    setForm({ name: "", value: 0, monthly: 0, goalId: form.goalId }); setOpen(false); setSaid(`${name} added.`);
  };
  return (
    <section id="mg-money" aria-labelledby="mg-own" className="scroll-mt-20 border-t border-border bg-muted">
      <div className="shell py-16">
        <h2 id="mg-own" className={heading}>What you have, and what it is for</h2>
        <p className="num mt-3 max-w-[62ch] text-lg text-muted-foreground">Deposits, provident fund, mutual funds, gold. Choose the goal each one is for.{idle.length > 0 && <> <strong className="text-foreground">{rs(idle.reduce((t, h) => t + h.value, 0))}</strong> has no goal yet.</>}</p>
        {a.holdings.length > 0 && <ul className="mt-8 divide-y divide-border border-y border-border">
          {a.holdings.map((h) => (
            <li key={h.id} className="grid items-center gap-x-6 gap-y-2 py-4 sm:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_260px_260px_44px]">
              <span className="min-w-0 text-lg font-bold break-words">{h.name}</span>
              <span className="num text-muted-foreground"><strong className="text-lg text-foreground">{rs(h.value)}</strong>{h.monthly > 0 && ` and ${rs(h.monthly)} a month`}</span>
              <span className="flex min-w-0 gap-2 sm:col-span-2 lg:contents">{goalFor(h.goalId ?? "", (v) => put(h.id, { goalId: v || null }), `Goal for ${h.name}`)}
                <button type="button" onClick={() => { set((o) => ({ ...o, holdings: o.holdings.filter((x) => x.id !== h.id) })); setSaid(`${h.name} removed.`); }} aria-label={`Remove ${h.name}`} className="grid size-11 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-background hover:text-[#c21b18] print:hidden"><Trash2 aria-hidden className="size-5" /></button></span>
            </li>
          ))}
        </ul>}
        <div className="mt-6 print:hidden">
          {open ? (
            <form onSubmit={add} className="grid max-w-2xl gap-5 rounded-xl bg-background p-6">
              <div className="flex items-center justify-between gap-4"><label htmlFor="mg-n" className="font-semibold">What is it?</label><Input id="mg-n" value={form.name} maxLength={60} placeholder="Bank deposit" onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-11 w-0 max-w-64 min-w-0 flex-1 text-base shadow-none md:text-base" /></div>
              <Field spec={money("Worth today")} value={form.value} onChange={(value) => setForm((f) => ({ ...f, value }))} />
              <Field spec={money("You add each month")} value={form.monthly} onChange={(m) => setForm((f) => ({ ...f, monthly: m }))} />
              <div className="flex items-center justify-between gap-4"><span aria-hidden className="shrink-0 font-semibold">It is for</span><span className="w-64 min-w-0">{goalFor(form.goalId, (goalId) => setForm({ ...form, goalId }), "It is for")}</span></div>
              <div className="flex flex-wrap gap-2"><Button type="submit" className={btn}>Add it</Button>{a.holdings.length > 0 && <Button type="button" variant="ghost" onClick={() => setOpen(false)} className={btn}>Cancel</Button>}</div>
            </form>
          ) : <Button type="button" variant="outline" onClick={() => setOpen(true)} className={cn(btn, "bg-background shadow-none")}><Plus aria-hidden />Add something you have</Button>}
          <p role="status" className="mt-3 font-semibold empty:hidden">{said}</p>
        </div>
      </div>
    </section>
  );
}

/** The reason to come back: what this month's change was made of. */
function CheckIn({ a, set, now }: { a: Account; set: Set; now: Date }) {
  const [form, setForm] = useState<Record<string, { value: number; added: number }> | null>(null);
  const c = changed(a);
  const save = (e: FormEvent) => {
    e.preventDefault();
    set((o) => ({ ...o, since: "your last check-in", holdings: o.holdings.map((h) => (form?.[h.id] ? { ...h, last: h.value, ...form[h.id] } : h)) }));
    setForm(null);
  };
  return (
    <section aria-labelledby="mg-in" className="border-t border-border">
      <div className="shell grid gap-10 py-16 *:min-w-0 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div>
          <h2 id="mg-in" className={heading}>{a.since ? `Since ${a.since}` : "Your monthly check-in"}</h2>
          <p className="mt-4 max-w-[46ch] text-muted-foreground">Once a month, type in what each thing is worth now. It takes a few minutes. You will see what came from you, and what came from prices and interest.</p>
          {!form && <Button type="button" onClick={() => setForm(Object.fromEntries(a.holdings.map((h) => [h.id, { value: h.value + h.monthly, added: h.monthly }])))} className={cn(btn, "mt-6 print:hidden")}>Check in for {now.toLocaleDateString("en-IN", { month: "long" })}</Button>}
        </div>
        {form ? (
          <form onSubmit={save} aria-label="Monthly check-in" className="space-y-8">
            <p className="text-muted-foreground">We have filled in last time’s value plus your usual monthly amount. Change it to what your statement or app shows.</p>
            {a.holdings.filter((h) => form[h.id]).map((h) => (
              <div key={h.id} role="group" aria-labelledby={`in-${h.id}`} className="space-y-3 border-t border-border pt-4"><h3 id={`in-${h.id}`} className="text-lg font-bold break-words">{h.name}</h3>
                <Field spec={money("Worth now")} value={form[h.id].value} onChange={(value) => setForm((f) => f && { ...f, [h.id]: { ...f[h.id], value } })} />
                <Field spec={money("You added")} value={form[h.id].added} onChange={(added) => setForm((f) => f && { ...f, [h.id]: { ...f[h.id], added } })} />
              </div>
            ))}
            <div className="flex flex-wrap gap-2"><Button type="submit" className={btn}>Save the check-in</Button><Button type="button" variant="ghost" onClick={() => setForm(null)} className={btn}>Cancel</Button></div>
          </form>
        ) : a.since ? (
          <dl aria-live="polite" className="num divide-y divide-border border-y border-border text-lg">
            {[["You had", rs(c.last)], ["You added", signedRs(c.added)], ["Prices and interest", signedRs(c.rest)]].map(([t, d]) => <div key={t} className="flex items-baseline justify-between gap-6 py-4"><dt>{t}</dt><dd className="text-xl font-bold">{d}</dd></div>)}
            <div className="flex items-baseline justify-between gap-6 py-4"><dt className="font-bold">You have now</dt><dd className="text-3xl font-bold">{rs(c.value)}</dd></div>
          </dl>
        ) : <p className="self-center text-lg text-muted-foreground">Your first check-in will show here.</p>}
      </div>
    </section>
  );
}

function YearPick({ label, value, from, to, onChange }: { label: string; value: number; from: number; to: number; onChange: (y: number) => void }) {
  const id = useId();
  return <div className="flex items-center justify-between gap-4"><label htmlFor={id} className="font-semibold">{label}</label><select id={id} value={value} onChange={(e) => onChange(Number(e.target.value))} className={cn(select, "num w-28 text-lg font-bold")}>{Array.from({ length: to - from + 1 }, (_, i) => from + i).map((y) => <option key={y}>{y}</option>)}</select></div>;
}

/** Asks once more before anything is deleted. */
function Sure({ ask, yes, no, onYes, children }: { ask: string; yes: string; no: string; onYes: () => void; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-11 items-center gap-2 text-left font-semibold text-[#c21b18] hover:underline">{children}</button>;
  return (
    <div role="alert" className="space-y-3"><p className="font-semibold">{ask}</p><div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" onClick={onYes} className="h-11 text-base shadow-none">{yes}</Button><Button type="button" variant="ghost" onClick={() => setOpen(false)} className="h-11 text-base">{no}</Button></div></div>
  );
}
