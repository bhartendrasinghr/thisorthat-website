"use client";

import NumberFlow from "@number-flow/react";
import { curveLinear } from "d3-shape";
import { Check, Link2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, type RefObject, useEffect, useId, useRef, useState } from "react";
import { Area } from "@/components/charts/area";
import { AreaChart } from "@/components/charts/area-chart";
import { Grid } from "@/components/charts/grid";
import { ChartTooltip } from "@/components/charts/tooltip";
import { XAxis } from "@/components/charts/x-axis";
import { YAxis } from "@/components/charts/y-axis";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { inr, shortINR, track } from "@/lib/format";
import { parseAmount } from "@/lib/sip";
import { cn } from "@/lib/utils";

export type FieldSpec = {
  label: string; min: number; max: number; step: number; start: number;
  /** "₹" makes it a money field, which also accepts "1.5 lakh" and "2 cr". */
  prefix?: string; unit?: string; help?: string;
  /** For very wide ranges: gives small amounts most of the slider's travel. */
  wide?: boolean;
  /** A typed value may go past the end of the slider, up to this. */
  typedMax?: number;
  /** Typed only, no slider. For pages with many amounts. */
  plain?: boolean;
};
export type Specs<K extends string> = Record<K, FieldSpec>;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const top = (f: FieldSpec) => f.typedMax ?? f.max;

/**
 * State shared by every calculator. Keys match the slider ids of the plain-HTML
 * pages, so links people have already shared and answers their browser has
 * saved still open correctly.
 */
export function useCalc<K extends string>(tool: string, specs: Specs<K>) {
  const keys = Object.keys(specs) as K[];
  const start = Object.fromEntries(keys.map((k) => [k, specs[k].start])) as Record<K, number>;
  const [values, setValues] = useState(start);
  const [ready, setReady] = useState(false);
  const store = `tot:tool:/${tool}.html`;
  // After the #, which browsers never send to a server.
  const packed = (v: Record<K, number>) => `#${new URLSearchParams(keys.map((k) => [k, String(v[k])]))}`;

  useEffect(() => {
    const merge = (source: Record<string, unknown>) => {
      const next = { ...start };
      for (const k of keys) {
        const v = Number(source[k]);
        if (source[k] != null && source[k] !== "" && Number.isFinite(v)) next[k] = clamp(v, specs[k].min, top(specs[k]));
      }
      setValues(next);
    };
    // Links shared before December 2026 used "?". The tag in <head> moves those behind the # too.
    const url = Object.fromEntries([...new URLSearchParams(location.search), ...new URLSearchParams(location.hash.slice(1))]);
    let from = "blank";
    if (keys.some((k) => k in url)) { merge(url); from = "url"; window.history.replaceState(null, "", location.pathname); }
    else {
      try {
        const saved = localStorage.getItem(store);
        if (saved) { merge(JSON.parse(saved)); from = "storage"; }
      } catch { /* private mode */ }
    }
    setReady(true);
    track("tool_open", { tool, state: from });
    // The specs are constants, so this runs once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      // Kept in this browser only. The numbers never go into the address, because analytics reads the address.
      try { localStorage.setItem(store, JSON.stringify(values)); } catch { /* private mode */ }
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values, ready]);

  const set = (k: K, v: number) => setValues((old) => ({ ...old, [k]: v }));
  return {
    v: values, set,
    link: () => location.origin + location.pathname + packed(values),
    field: (k: K) => ({ spec: specs[k], value: values[k], onChange: (n: number) => set(k, n) }),
    tool,
  };
}

const TRAVEL = 1000;
const CURVE = 3;
const toTravel = (f: FieldSpec, v: number) => ((clamp(v, f.min, f.max) - f.min) / (f.max - f.min)) ** (1 / CURVE) * TRAVEL;
function fromTravel(f: FieldSpec, t: number) {
  const raw = f.min + (f.max - f.min) * (t / TRAVEL) ** CURVE;
  const step = Math.max(f.step, raw > 0 ? 10 ** Math.floor(Math.log10(raw)) / 20 : 0);
  return clamp(Math.round(raw / step) * step, f.min, f.max);
}

export function Field({ spec: f, value, onChange }: { spec: FieldSpec; value: number; onChange: (v: number) => void }) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const money = f.prefix === "₹";
  const said = `${f.prefix ?? ""}${inr(value, 2)}${f.unit ? ` ${f.unit}` : ""}`;
  const nudge = (by: number) => { onChange(clamp(value + by * f.step, f.min, top(f))); setDraft(null); };
  const slide = (t: number) => {
    if (!f.wide) return onChange(t);
    const next = fromTravel(f, t);
    // One key press must always move the value, even where rounding would hide it.
    onChange(next === value ? clamp(value + Math.sign(t - toTravel(f, value)) * f.step, f.min, f.max) : next);
  };
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="leading-snug font-semibold">{f.label}</label>
        <span className="flex shrink-0 items-center gap-2">
          {f.prefix && <span className="text-muted-foreground">{f.prefix}</span>}
          <Input id={id} value={draft ?? inr(value, 2)} inputMode={money ? "text" : "decimal"} autoComplete="off"
            aria-describedby={f.help ? `${id}-help` : undefined}
            onFocus={(e) => { setDraft(inr(value, 2)); e.target.select(); }}
            onChange={(e) => { setDraft(e.target.value); const n = parseAmount(e.target.value); if (n !== null) onChange(clamp(n, f.min, top(f))); }}
            onBlur={() => setDraft(null)}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); nudge(e.key === "ArrowUp" ? 1 : -1); }
            }}
            className={cn("num h-11 text-right text-lg font-bold shadow-none md:text-lg", money ? "w-36" : "w-[72px]")} />
          {f.unit && <span className="text-[15px] whitespace-nowrap text-muted-foreground">{f.unit}</span>}
        </span>
      </div>
      {!f.plain && <Slider value={[f.wide ? toTravel(f, value) : clamp(value, f.min, f.max)]} min={f.wide ? 0 : f.min} max={f.wide ? TRAVEL : f.max} step={f.wide ? 1 : f.step}
        onValueChange={([t]) => slide(t)} aria-label={f.label} valueText={said}
        className="mt-2 h-11 [&_[data-slot=slider-range]]:bg-primary [&_[data-slot=slider-thumb]]:size-6 [&_[data-slot=slider-thumb]]:border-[6px] [&_[data-slot=slider-thumb]]:border-primary [&_[data-slot=slider-thumb]]:bg-white [&_[data-slot=slider-track]]:bg-[#d9d7d1]" />}
      {f.help && <p id={`${id}-help`} className="mt-1 text-[14px] text-muted-foreground">{f.help}</p>}
    </div>
  );
}

/** Pick one of a few. Keeps a number, so it travels in the link like every other field. */
export function Choice({ label, value, options, onChange, columns }: {
  label: string; value: number; options: { value: number; label: string }[]; onChange: (v: number) => void; columns?: number;
}) {
  const id = useId();
  return (
    <div>
      <p id={id} className="font-semibold">{label}</p>
      <ToggleGroup type="single" value={String(value)} onValueChange={(t) => t && onChange(Number(t))} aria-labelledby={id}
        className="mt-3 grid w-full gap-1 rounded-lg bg-muted p-1" style={{ gridTemplateColumns: `repeat(${columns ?? options.length}, minmax(0, 1fr))` }}>
        {options.map((o) => (
          <ToggleGroupItem key={o.value} value={String(o.value)} className="num h-auto min-h-11 min-w-0 rounded-md px-1 py-2 text-[16px] leading-tight font-semibold whitespace-normal text-muted-foreground data-[state=on]:bg-foreground data-[state=on]:text-white">{o.label}</ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

/** Less-used settings, closed until asked for. */
export function MoreFields({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-t border-border pt-5">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-semibold text-primary [&::-webkit-details-marker]:hidden">
        {title}<span aria-hidden className="text-2xl leading-none font-normal transition-transform duration-200 group-open:rotate-45">+</span>
      </summary>
      <div className="space-y-5 pt-4">{children}</div>
    </details>
  );
}

/** A big rupee figure whose digits roll to the new value. */
export function Rupees({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  const [n, unit] = value >= 1e7 ? [value / 1e7, " Cr"] : value >= 1e5 ? [value / 1e5, " L"] : [value, ""];
  return <NumberFlow value={n} locales="en-IN" prefix="₹" suffix={unit + suffix} format={{ maximumFractionDigits: unit ? 2 : 0 }} className={className} willChange />;
}
export function Count({ value, suffix, className }: { value: number; suffix?: string; className?: string }) {
  return <NumberFlow value={value} locales="en-IN" suffix={suffix} className={className} willChange />;
}
export const BIG = "num mt-1 text-[clamp(48px,7.4vw,84px)] leading-none font-bold tracking-[-0.04em]";

function ShareButton({ link, tool }: { link: () => string; tool: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = link();
    const native = typeof navigator.share === "function";
    track("tool_share", { tool, method: native ? "web_share" : "clipboard", placement: "inline" });
    try {
      if (native) { await navigator.share({ title: document.title, url }); return; }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* the reader closed the share sheet */ }
  };
  return (
    <Button type="button" variant="outline" onClick={share} className="h-11 shrink-0 border-white/30 bg-transparent px-3.5 text-[15px] font-semibold text-white shadow-none hover:bg-white/10 hover:text-white">
      {copied ? <Check aria-hidden /> : <Link2 aria-hidden />}{copied ? "Link copied" : "Share"}
    </Button>
  );
}

/** Inputs beside the ink answer panel, with the answer pinned to the foot of a phone once it scrolls away. */
export function Workbench({ calc, formLabel, fields, label, answer, short, children }: {
  calc: { link: () => string; tool: string }; formLabel: string; fields: ReactNode;
  /** What the answer is, the large figure, and the figure for the pinned bar. */
  label: string; answer: ReactNode; short: ReactNode; children?: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null), bench = useRef<HTMLDivElement>(null);
  // The bar repeats the answer while the fields are in view and the answer is not.
  const seen = useOnScreen(panel), near = useOnScreen(bench);
  return (
    <>
      <div ref={bench} className="shell grid gap-6 pb-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-8">
        <form onSubmit={(e) => e.preventDefault()} aria-label={formLabel} className="order-2 min-w-0 space-y-5 rounded-xl border border-border bg-background p-6 sm:p-8 lg:order-1">{fields}</form>
        <div ref={panel} className="on-ink order-1 flex min-w-0 flex-col rounded-xl bg-foreground p-6 text-white sm:p-8 lg:sticky lg:top-24 lg:order-2">
          <div className="flex items-start justify-between gap-4">
            <p className="pt-1.5 text-lg leading-snug text-[#c9c3b5]">{label}</p>
            <ShareButton link={calc.link} tool={calc.tool} />
          </div>
          {answer}
          {children}
        </div>
      </div>
      {!seen && near && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-foreground text-white lg:hidden">
          <div className="shell flex h-[72px] items-center justify-between gap-4">
            <span className="text-[15px] leading-tight text-[#c9c3b5]">{label}</span>
            <span className="num shrink-0 text-2xl font-bold">{short}</span>
          </div>
        </div>
      )}
    </>
  );
}
function useOnScreen(ref: RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: "0px 0px -72px" });
    if (ref.current) o.observe(ref.current);
    return () => o.disconnect();
  }, [ref]);
  return seen;
}

/** The verdict in words. It fades across when the verdict changes, not on every digit. */
export function Verdict({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const still = useReducedMotion();
  return (
    <div aria-live="polite" className="mt-5">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={id} initial={{ opacity: 0, y: still ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          <p className="text-xl font-bold">{title}</p>
          <p className="mt-1 max-w-[58ch] text-[#ded9cd]">{children}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function Figures({ items }: { items: { label: string; value: ReactNode; line?: string }[] }) {
  return (
    <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
      {items.map((i) => (
        <div key={i.label}>
          <dt className="flex items-center gap-2 text-[15px] text-[#c9c3b5]">{i.line && <i aria-hidden className="h-[3px] w-5 rounded-full" style={{ background: i.line }} />}{i.label}</dt>
          <dd className="num text-xl font-bold">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export const GOLD = "var(--marigold)";
export const WHITE = "#ffffff";
export type Line = {
  key: string; name: string; color: string; fill?: number;
  /** For stacked areas: the row key that holds this layer's own amount, shown in the tooltip. */
  own?: string;
};

/** Money over time, on the ink panel. Rows carry `x`, a whole number of years or an age. */
export function MoneyChart({ rows, lines, tick, summary }: {
  rows: ({ x: number } & Record<string, number | undefined>)[]; lines: Line[]; tick: (x: number) => string; summary: string;
}) {
  const data = rows.map((r) => ({ ...r, date: new Date(2000 + r.x, 0, 1) }));
  return (
    <div className="mt-5 h-[240px] sm:h-[290px]" role="img" aria-label={summary}>
      <AreaChart data={data} aspectRatio="auto" style={{ height: "100%" }} animationDuration={700} margin={{ top: 12, right: 12, bottom: 34, left: 60 }}>
        <Grid strokeDasharray="" fadeHorizontal={false} numTicksRows={4} />
        {lines.map((l) => (
          <Area key={l.key} dataKey={l.key} stroke={l.color} fill={l.color} fillOpacity={l.fill ?? 0} gradientToOpacity={l.own ? l.fill : (l.fill ?? 0) / 5} strokeWidth={2.5} curve={curveLinear} showHighlight={false} />
        ))}
        <XAxis numTicks={4} labels={rows.map((r) => tick(r.x))} />
        <YAxis numTicks={4} formatValue={(n) => (n === 0 ? "0" : `₹${shortINR(n)}`)} />
        <ChartTooltip showDatePill={false}
          content={({ point }) => (
            <div className="px-3.5 py-3 text-[14px] text-foreground">
              <p className="mb-1 text-muted-foreground">{tick(point.x as number)}</p>
              {lines.filter((l) => point[l.key] != null).map((l) => (
                <p key={l.key} className="flex justify-between gap-6">{l.name} <strong className="num">₹{shortINR(point[l.own ?? l.key] as number)}</strong></p>
              ))}
            </div>
          )} />
      </AreaChart>
    </div>
  );
}

export const Note = ({ children }: { children: ReactNode }) => <p className="mt-4 text-[14px] text-[#c9c3b5]">{children}</p>;

/** The band under the calculator: one idea on the left, its working on the right. */
export function Band({ title, text, children }: { title: string; text: ReactNode; children: ReactNode }) {
  return (
    <section className="border-y border-border bg-muted">
      <div className="shell grid gap-10 py-16 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div>
          <h2 className="text-3xl leading-tight font-bold tracking-tight">{title}</h2>
          <div className="mt-4 max-w-[46ch] space-y-4 text-muted-foreground">{text}</div>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

/** A horizontal bar with its label and figure above it. `share` is 0 to 100. */
export function Bar({ label, note, value, share, strong, under }: { label: string; note?: string; value: ReactNode; share: number; strong?: boolean; under?: ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <span><strong>{label}</strong> {note && <span className="num text-[15px] text-muted-foreground">{note}</span>}</span>
        <span className="num text-xl font-bold whitespace-nowrap">{value}</span>
      </div>
      <div className="mt-2 h-3" aria-hidden>
        <div className={cn("h-full rounded-r-[4px] transition-[width] duration-300 ease-out", strong ? "bg-primary" : "bg-[#8fb0e3]")} style={{ width: `${clamp(share, 0, 100)}%` }} />
      </div>
      {under && <p className="num mt-1.5 text-[15px] text-muted-foreground">{under}</p>}
    </div>
  );
}

/** A full year-by-year table, closed until asked for. */
export function YearTable({ title, intro, head, rows }: { title: string; intro: string; head: string[]; rows: string[][] }) {
  return (
    <section className="shell pt-16">
      <details className="group rounded-xl border border-border">
        <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-6 text-xl font-bold [&::-webkit-details-marker]:hidden">
          {title}<span aria-hidden className="text-3xl leading-none font-normal text-primary transition-transform duration-200 group-open:rotate-45">+</span>
        </summary>
        <div className="border-t border-border px-6 pt-5 pb-6">
          <p className="max-w-[68ch] text-muted-foreground">{intro}</p>
          <div className="relative mt-5 max-h-[480px] overflow-auto" tabIndex={0} role="region" aria-label={title}>
            <table className="num w-full min-w-[620px] text-right text-[15px]">
              <thead className="sticky top-0 bg-background">
                <tr>{head.map((h, i) => <th key={h} scope="col" className={cn("border-b border-border py-3 pr-4 font-semibold whitespace-nowrap", i === 0 && "text-left")}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r[0]} className="hover:bg-muted">{r.map((c, i) => <td key={head[i]} className={cn("border-b border-border py-2.5 pr-4 whitespace-nowrap", i === 0 && "text-left font-semibold")}>{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </details>
    </section>
  );
}
