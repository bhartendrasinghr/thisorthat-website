"use client";

import { curveLinear } from "d3-shape";
import { useState } from "react";
import { Area } from "@/components/charts/area";
import { AreaChart } from "@/components/charts/area-chart";
import { Bar } from "@/components/charts/bar";
import { BarChart } from "@/components/charts/bar-chart";
import { Grid } from "@/components/charts/grid";
import { ChartTooltip } from "@/components/charts/tooltip";
import { XAxis } from "@/components/charts/x-axis";
import { YAxis } from "@/components/charts/y-axis";
import { inr, monthYear, signed } from "@/lib/format";
import { cn } from "@/lib/utils";

export type Month = { m: string; v: number };
const at = (m: string) => Date.parse(`${m}-01T00:00:00Z`);
const crore = (n: number) => `${n < 0 ? "\u2212" : ""}₹${inr(Math.abs(Math.round(n)))} crore`;

/** One bar a month: blue when money came in, red when it went out. */
export function MonthBars({ rows, label, height = 280, onInk }: { rows: Month[]; label: string; height?: number; onInk?: boolean }) {
  const data = rows.map((r) => ({ name: monthYear(at(r.m)), v: r.v, fill: r.v < 0 ? (onInk ? "#ff7a78" : "var(--loss)") : onInk ? "var(--marigold)" : "var(--primary)" }));
  return (
    <div>
      <div role="img" aria-label={label} style={{ height }}>
        <BarChart data={data} aspectRatio="auto" className="h-full" barGap={rows.length > 40 ? 0.2 : 0.35} animationDuration={600} margin={{ top: 12, right: 4, bottom: 12, left: 66 }}>
          <Grid strokeDasharray="" fadeHorizontal={false} numTicksRows={4} />
          <YAxis numTicks={4} formatValue={(n) => `${n < 0 ? "\u2212" : ""}${inr(Math.abs(n))}`} />
          <Bar dataKey="v" colorKey="fill" lineCap={2} fadedOpacity={0.45} />
          <ChartTooltip showDatePill={false} content={({ point }) => (
            <div className="px-3.5 py-3 text-[14px] text-foreground"><p className="text-muted-foreground">{point.name as string}</p><p className="num font-bold">{crore(point.v as number)}</p></div>
          )} />
        </BarChart>
      </div>
      <p aria-hidden className={cn("num mt-1 flex justify-between pl-[66px] text-[14px]", onInk ? "text-[#c9c3b5]" : "text-muted-foreground")}><span>{data[0].name}</span><span>{data[data.length - 1].name}</span></p>
    </div>
  );
}

/** One bar a year, in percent. */
export function YearBars({ rows, label }: { rows: [number, number][]; label: string }) {
  const data = rows.map(([y, v]) => ({ name: String(y), v, fill: v < 0 ? "var(--loss)" : "var(--primary)" }));
  return (
    <div>
      <div role="img" aria-label={label} className="h-[300px]">
        <BarChart data={data} aspectRatio="auto" className="h-full" barGap={0.3} animationDuration={600} margin={{ top: 12, right: 4, bottom: 12, left: 52 }}>
          <Grid strokeDasharray="" fadeHorizontal={false} numTicksRows={5} />
          <YAxis numTicks={5} formatValue={(n) => `${n < 0 ? "\u2212" : ""}${Math.abs(n)}%`} />
          <Bar dataKey="v" colorKey="fill" lineCap={2} fadedOpacity={0.45} />
          <ChartTooltip showDatePill={false} content={({ point }) => (
            <div className="px-3.5 py-3 text-[14px] text-foreground"><p className="text-muted-foreground">{point.name as string}</p><p className="num font-bold">{signed(point.v as number)}</p></div>
          )} />
        </BarChart>
      </div>
      <p aria-hidden className="num mt-1 flex justify-between pl-[52px] text-[14px] text-muted-foreground"><span>{rows[0][0]}</span><span>{rows[rows.length - 1][0]}</span></p>
    </div>
  );
}

const KINDS = [["equity", "Equity"], ["debt", "Debt"], ["hybrid", "Hybrid"], ["passive", "Passive"], ["total", "Everything"]] as const;
export type Flow = { m: string } & Record<(typeof KINDS)[number][0], number>;

export function FlowsByKind({ rows }: { rows: Flow[] }) {
  const [kind, setKind] = useState<(typeof KINDS)[number]>(KINDS[0]);
  const series = rows.map((r) => ({ m: r.m, v: r[kind[0]] }));
  const out = series.filter((r) => r.v < 0).length;
  return (
    <div>
      <div role="group" aria-label="Kind of fund" className="flex gap-2 overflow-x-auto pb-2">
        {KINDS.map((k) => (
          <button key={k[0]} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}
            className={cn("min-h-11 shrink-0 rounded-lg border px-4 font-semibold", k === kind ? "border-foreground bg-foreground text-white" : "border-border bg-background hover:border-foreground")}>{k[1]}</button>
        ))}
      </div>
      <p className="mt-4 mb-2 text-lg" aria-live="polite">{kind[1] === "Everything" ? "All funds together" : `${kind[1]} funds`}: more came in than went out in {rows.length - out} of {rows.length} months.</p>
      <MonthBars key={kind[0]} rows={series} label={`Net money into ${kind[1].toLowerCase()} funds each month, ${rows.length} months. ${out} of them negative. The figures are in the table below.`} />
    </div>
  );
}

export function SipLine({ rows }: { rows: Month[] }) {
  const data = rows.map((r) => ({ date: new Date(at(r.m)), v: r.v }));
  return (
    <div className="h-[280px]" role="img" aria-label={`Monthly SIP money from ${crore(rows[0].v)} in ${monthYear(at(rows[0].m))} to ${crore(rows[rows.length - 1].v)} in ${monthYear(at(rows[rows.length - 1].m))}.`}>
      <AreaChart data={data} aspectRatio="auto" style={{ height: "100%" }} animationDuration={600} margin={{ top: 12, right: 14, bottom: 34, left: 62 }}>
        <Grid strokeDasharray="" fadeHorizontal={false} numTicksRows={4} />
        <Area dataKey="v" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.18} gradientToOpacity={0.02} strokeWidth={2.5} curve={curveLinear} showHighlight={false} />
        <XAxis numTicks={4} labels={data.map((r) => monthYear(r.date.getTime()))} />
        <YAxis numTicks={4} formatValue={(n) => inr(n)} />
        <ChartTooltip showDatePill={false} content={({ point }) => (
          <div className="px-3.5 py-3 text-[14px] text-foreground"><p className="text-muted-foreground">{monthYear((point.date as Date).getTime())}</p><p className="num font-bold">{crore(point.v as number)}</p></div>
        )} />
      </AreaChart>
    </div>
  );
}
