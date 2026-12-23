"use client";

import { curveLinear } from "d3-shape";
import { useMemo, useState } from "react";
import { Area } from "@/components/charts/area";
import { AreaChart } from "@/components/charts/area-chart";
import { Grid } from "@/components/charts/grid";
import { ChartTooltip } from "@/components/charts/tooltip";
import { XAxis } from "@/components/charts/x-axis";
import { YAxis } from "@/components/charts/y-axis";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { fullDate, inr, monthYear } from "@/lib/format";
import { growthOf10k, type Point } from "@/lib/fund-math";

const PERIODS = [["1", "1 year"], ["3", "3 years"], ["5", "5 years"], ["10", "10 years"], ["all", "All"]] as const;
export const SERIES = ["var(--chart-1)", "var(--chart-2)"];

export function GrowthChart({ funds }: { funds: { name: string; pts: Point[] }[] }) {
  const [wanted, setWanted] = useState("5");
  const series = useMemo(
    () => new Map(PERIODS.map(([k]) => [k as string, growthOf10k(funds.map((f) => f.pts), k === "all" ? null : Number(k))])),
    [funds],
  );
  const period = series.get(wanted) ? wanted : "all";
  const data = series.get(period)!;
  const last = data[data.length - 1];
  const from = (data[0].date as Date).getTime();
  const to = (last.date as Date).getTime();

  return (
    <section aria-labelledby="growth-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="growth-title" className="text-2xl font-bold tracking-tight">What ₹10,000 became</h2>
          <p className="num mt-1 text-[15px] text-muted-foreground">{fullDate(from)} to {fullDate(to)}</p>
        </div>
        <ToggleGroup type="single" value={period} onValueChange={(v) => v && setWanted(v)} aria-label="Period" className="gap-0.5 rounded-lg bg-muted p-1">
          {PERIODS.map(([k, label]) => (
            <ToggleGroupItem key={k} value={k} disabled={!series.get(k)}
              className="h-10 min-w-0 rounded-md px-2.5 text-[15px] font-semibold text-muted-foreground data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-xs sm:px-3.5">
              <span className="sm:hidden">{k === "all" ? "All" : `${k}Y`}</span><span className="hidden sm:inline">{label}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <ul className="mt-5 flex flex-wrap gap-x-10 gap-y-3">
        {funds.map((f, i) => (
          <li key={f.name} className="flex items-start gap-2.5">
            <span aria-hidden className="mt-[11px] h-[3px] w-5 rounded-full" style={{ background: SERIES[i] }} />
            <span className="leading-tight"><span className="text-[15px]">{f.name}</span><br />
              <strong className="num text-xl">₹{inr(last[`f${i}`] as number)}</strong></span>
          </li>
        ))}
      </ul>

      <div className="mt-4 h-[280px] sm:h-[380px]" role="img"
        aria-label={`Line chart. ${funds.map((f, i) => `₹10,000 in ${f.name} became ₹${inr(last[`f${i}`] as number)}`).join(". ")}, ${monthYear(from)} to ${monthYear(to)}.`}>
        <AreaChart data={data} aspectRatio="auto" style={{ height: "100%" }} animationDuration={700}
          margin={{ top: 16, right: 8, bottom: 36, left: 64 }} key={funds.map((f) => f.name).join()}>
          <Grid strokeDasharray="" fadeHorizontal={false} />
          {funds.map((f, i) => (
            <Area key={f.name} dataKey={`f${i}`} stroke={SERIES[i]} fill={SERIES[i]} curve={curveLinear} strokeWidth={2.25}
              fillOpacity={funds.length === 1 ? 0.16 : 0} showHighlight={false} />
          ))}
          <XAxis numTicks={4} labels={data.map((d) => monthYear((d.date as Date).getTime()))} />
          <YAxis numTicks={5} formatValue={(v) => `₹${inr(v)}`} />
          <ChartTooltip showDatePill={false}
            content={({ point }) => (
              <div className="px-3.5 py-3 text-[14px]">
                <p className="num mb-1.5 text-muted-foreground">{fullDate((point.date as Date).getTime())}</p>
                {funds.map((f, i) => (
                  <p key={f.name} className="flex max-w-[260px] items-baseline justify-between gap-5">
                    <span className="flex min-w-0 items-center gap-2"><i aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: SERIES[i] }} /><span className="truncate">{f.name}</span></span>
                    <strong className="num">₹{inr(point[`f${i}`] as number)}</strong>
                  </p>
                ))}
              </div>
            )} />
        </AreaChart>
      </div>
    </section>
  );
}
