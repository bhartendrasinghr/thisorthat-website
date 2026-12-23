"use client";

import { type ReactNode } from "react";
import { shortINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CATEGORIES } from "./categories";
import { type FieldSpec, Field, Note, useCalc, Workbench } from "./kit";

type Part = { name: string; does: string; color: string };
export type MixProps = { tool: string; specs: Record<string, FieldSpec>; keys: string[]; examples: { name: string; mix: number[] }[]; formLabel: string; label: string; parts: Part[]; weights: (v: Record<string, number>) => number[]; atLeast?: boolean; flag?: (v: Record<string, number>) => string; note: string };

/** A split that has to add up to 100, and what it holds. */
function Mix({ tool, specs, keys, examples, formLabel, label, parts, weights, atLeast, flag, note }: MixProps) {
  const calc = useCalc(tool, specs);
  const { v, set, field } = calc;
  const total = keys.reduce((a, k) => a + v[k], 0);
  const whole = total === 100;
  const held = total > 0 ? weights(v).map((w) => (w / total) * 100) : parts.map(() => 0);
  const warning = flag?.(v);
  const status = whole ? "Adds up to 100%" : total < 100 ? `${100 - total}% still to place` : `${total - 100}% too much`;
  const lines: ReactNode = parts.map((p, i) => {
    const pct = Math.round(held[i]);
    const min = atLeast && i < parts.length - 1 && pct > 0;
    return (
      <div key={p.name} className="grid grid-cols-[16px_1fr_auto] gap-x-3 border-b border-white/15 py-4">
        <i aria-hidden className={cn("mt-1.5 size-3.5 rounded-[3px]", p.color)} />
        <dt><strong className="text-lg">{p.name}</strong><span className="block max-w-[48ch] text-[15px] text-[#c9c3b5]">{p.does}</span></dt>
        <dd className="num text-right text-xl font-bold whitespace-nowrap">{min && <span className="text-[14px] font-normal text-[#c9c3b5]">at least </span>}{pct}%{whole && v.amount > 0 && <span className="block text-[15px] font-normal text-[#c9c3b5]">₹{shortINR((v.amount * held[i]) / 100)}</span>}</dd>
      </div>
    );
  });
  return (
    <Workbench calc={calc} formLabel={formLabel} label={label} short={status}
      answer={<p className={cn("mt-1 text-[clamp(28px,3.6vw,42px)] leading-tight font-bold tracking-tight", !whole && "text-marigold")} aria-live="polite">{status}</p>}
      fields={<>
        <div role="group" aria-label="Start from an example">
          <p className="font-semibold">Start from an example</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {examples.map((e) => {
              const on = keys.every((k, i) => v[k] === e.mix[i]);
              return <button key={e.name} type="button" aria-pressed={on} onClick={() => keys.forEach((k, i) => set(k, e.mix[i]))} className={cn("min-h-11 rounded-[10px] border px-4 font-semibold", on ? "border-foreground bg-foreground text-white" : "border-border hover:bg-muted")}>{e.name}</button>;
            })}
          </div>
          <p className="mt-2 text-[15px] text-muted-foreground">They show how mixes differ. They are not suggestions.</p>
        </div>
        {keys.map((k) => <Field key={k} {...field(k)} />)}
        <Field {...field("amount")} />
      </>}>
      <div className="mt-6 flex h-6 gap-0.5" role="img" aria-label={parts.map((p, i) => `${p.name} ${Math.round(held[i])}%`).join(", ")}>
        {parts.map((p, i) => held[i] > 0 && <span key={p.name} className={cn("transition-[width] duration-300 ease-out first:rounded-l-[4px] last:rounded-r-[4px]", p.color)} style={{ width: `${held[i]}%` }} />)}
      </div>
      <dl className="mt-3">{lines}</dl>
      {warning && <p className="mt-5 text-[#ded9cd]">{warning}</p>}
      <Note>{note}</Note>
    </Workbench>
  );
}

const pct = (label: string, start: number): FieldSpec => ({ label, min: 0, max: 100, step: 5, start, unit: "%" });
const AMOUNT: FieldSpec = { label: "Amount, if you like", min: 0, max: 100_000_000, step: 10_000, start: 0, prefix: "₹", wide: true, typedMax: 10_000_000_000, help: "To see the split in rupees." };

export function AssetMix() {
  return (
    <Mix tool="asset-allocator" formLabel="Your split" label="Your split" keys={["equity", "debt", "gold", "cash"]}
      specs={{ equity: pct("Equity", 50), debt: pct("Debt", 35), gold: pct("Gold", 10), cash: pct("Cash", 5), amount: AMOUNT }}
      examples={[{ name: "Mostly steady", mix: [20, 60, 10, 10] }, { name: "Middle", mix: [50, 35, 10, 5] }, { name: "Mostly growth", mix: [75, 15, 5, 5] }]}
      weights={(v) => [v.equity, v.debt, v.gold, v.cash]}
      parts={[
        { name: "Equity", color: "bg-[#8fb0e3]", does: "Shares in companies, directly or through funds. Meant to grow over long periods. It can fall a third or more in a bad year and take years to come back." },
        { name: "Debt", color: "bg-white", does: "Loans to governments and companies, through bonds, FDs or debt funds. Steadier than equity, with lower growth. Some carry credit and interest rate risk." },
        { name: "Gold", color: "bg-marigold", does: "Often moves differently from shares. It pays no income, and can fall for years too." },
        { name: "Cash", color: "bg-white/45", does: "Savings and liquid funds, for spending and emergencies. It does not swing with the market, but inflation slowly eats it." },
      ]}
      note="This does not assess your risk or say which split is right for you." />
  );
}

export function FundMix() {
  const start = [60, 0, 0, 0, 40, 0, 0];
  return (
    <Mix tool="calc-mf-portfolio" formLabel="Your mix of categories" label="Your mix" atLeast keys={CATEGORIES.map((c) => c.key)}
      specs={{ ...Object.fromEntries(CATEGORIES.map((c, i) => [c.key, pct(c.name, start[i])])), amount: AMOUNT }}
      examples={[{ name: "Example A", mix: start }, { name: "Example B", mix: [30, 0, 30, 0, 40, 0, 0] }, { name: "Example C", mix: [0, 40, 0, 30, 0, 15, 15] }]}
      weights={(v) => {
        const sizes = [0, 1, 2].map((i) => CATEGORIES.reduce((a, c) => a + (v[c.key] * c.min[i]) / 100, 0));
        const total = CATEGORIES.reduce((a, c) => a + v[c.key], 0);
        return [...sizes, total - sizes[0] - sizes[1] - sizes[2]];
      }}
      flag={(v) => (v.index > 0 && v.large > 0 ? "A Nifty 50 index fund and a large cap fund both sit mostly in the same 100 companies, so check how much they overlap." : "")}
      parts={[
        { name: "Large companies", color: "bg-[#8fb0e3]", does: "The 100 biggest listed companies. Usually the steadiest part of equity, though they can still fall a third in a bad year." },
        { name: "Mid-sized companies", color: "bg-white", does: "Ranked 101 to 250 by size. More room to grow, and deeper falls in bad years." },
        { name: "Small companies", color: "bg-marigold", does: "Everything after 250. The widest swings: past falls of more than half have taken years to recover." },
        { name: "The fund manager's choice", color: "bg-white/45", does: "Each fund can place this part in any size of company, or partly outside equity. Its factsheet shows where it sits." },
      ]}
      note="Uses SEBI's minimum rule for each category. Real funds can hold more than the minimum." />
  );
}
