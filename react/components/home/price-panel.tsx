"use client";

import { curveLinear } from "d3-shape";
import { useState } from "react";
import { Area } from "@/components/charts/area";
import { AreaChart } from "@/components/charts/area-chart";
import { Grid } from "@/components/charts/grid";
import { ChartTooltip } from "@/components/charts/tooltip";
import { XAxis } from "@/components/charts/x-axis";
import { YAxis } from "@/components/charts/y-axis";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import NumberFlow from "@number-flow/react";
import { fullDate } from "@/lib/format";

export type PriceCategory = { key: string; name: string; pb: number; usual: number; since: string; points: [string, number][] };
const ts = (d: string) => Date.parse(`${d}T00:00:00Z`);

/** Price to book for four sizes of company, beside its own usual level. A fact, not a signal. */
export function PricePanel({ asof, categories }: { asof: string; categories: PriceCategory[] }) {
  const [key, setKey] = useState(categories[0].key);
  const c = categories.find((x) => x.key === key)!;
  const gap = Math.round((c.pb / c.usual - 1) * 100);
  const rows = c.points.map(([d, pb]) => ({ date: new Date(ts(d)), pb, usual: c.usual }));
  return (
    <section aria-labelledby="price-h" className="min-w-0 rounded-xl border border-border bg-background p-5 sm:p-7">
      <h2 id="price-h" className="text-xl leading-snug font-bold">What investors pay for each ₹1 a company owns</h2>
      <ToggleGroup type="single" value={key} onValueChange={(v) => v && setKey(v)} aria-label="Kind of company" className="mt-4 grid w-full grid-cols-4 gap-0.5 rounded-lg bg-muted p-1">
        {categories.map((x) => <ToggleGroupItem key={x.key} value={x.key} className="h-11 min-w-0 gap-0 rounded-md px-1 text-[15px] font-semibold text-muted-foreground data-[state=on]:bg-foreground data-[state=on]:text-white">{x.name.replace(" cap", "")}<span className="sr-only sm:not-sr-only">&nbsp;cap</span></ToggleGroupItem>)}
      </ToggleGroup>
      <div aria-live="polite" className="mt-5 flex flex-wrap items-baseline gap-x-4">
        <NumberFlow value={c.pb} locales="en-IN" prefix="₹" format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} className="num text-5xl leading-none font-bold tracking-[-0.03em]" />
        <span className="num text-muted-foreground">{gap === 0 ? "In line with" : `${Math.abs(gap)}% ${gap > 0 ? "above" : "below"}`} its usual ₹{c.usual.toFixed(2)}</span>
      </div>
      <p className="mt-3 flex flex-wrap gap-x-5 text-[15px] text-muted-foreground">
        <span className="flex items-center gap-2"><i aria-hidden className="h-[3px] w-5 rounded-full bg-primary" />Paid</span>
        <span className="flex items-center gap-2"><i aria-hidden className="h-[3px] w-5 rounded-full bg-[#85827a]" />Usual, the middle value since {c.since.slice(0, 4)}</span>
      </p>
      <div className="mt-2 h-[210px]" role="img" aria-label={`Price to book for ${c.name} companies since ${c.since.slice(0, 4)}, ending at ${c.pb} against a usual ${c.usual}.`}>
        <AreaChart key={key} data={rows} aspectRatio="auto" style={{ height: "100%" }} animationDuration={600} margin={{ top: 10, right: 12, bottom: 32, left: 36 }}>
          <Grid strokeDasharray="" fadeHorizontal={false} numTicksRows={4} />
          <Area dataKey="pb" stroke="var(--chart-1)" fill="var(--chart-1)" fillOpacity={0.16} gradientToOpacity={0.02} strokeWidth={2.25} curve={curveLinear} showHighlight={false} />
          <Area dataKey="usual" stroke="#85827a" fill="#85827a" fillOpacity={0} gradientToOpacity={0} strokeWidth={1.5} curve={curveLinear} showHighlight={false} />
          <XAxis numTicks={4} labels={rows.map((r) => String(r.date.getUTCFullYear()))} />
          <YAxis numTicks={4} formatValue={(n) => `₹${Math.round(n * 10) / 10}`} />
          <ChartTooltip showDatePill={false} content={({ point }) => (
            <div className="px-3.5 py-3 text-[14px]"><p className="text-muted-foreground">{fullDate((point.date as Date).getTime())}</p><p className="flex justify-between gap-6">Paid <strong className="num">₹{(point.pb as number).toFixed(2)}</strong></p></div>
          )} />
        </AreaChart>
      </div>
      <p className="mt-3 text-[14px] leading-snug text-muted-foreground">Price to book, net of debts, on {fullDate(ts(asof))}. Held back three months. It is not a signal to buy or sell. <a href="category-compass.html" className="font-semibold text-primary underline underline-offset-2">See all seven categories</a></p>
    </section>
  );
}
