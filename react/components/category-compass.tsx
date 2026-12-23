"use client";

import { curveLinear } from "d3-shape";
import { useEffect, useState } from "react";
import { Area } from "@/components/charts/area";
import { AreaChart } from "@/components/charts/area-chart";
import { Grid } from "@/components/charts/grid";
import { ChartTooltip } from "@/components/charts/tooltip";
import { XAxis } from "@/components/charts/x-axis";
import { YAxis } from "@/components/charts/y-axis";
import { Skeleton } from "@/components/ui/skeleton";
import { fullDate, monthYear, signed, track } from "@/lib/format";
import { cn } from "@/lib/utils";

type Category = {
  key: string; name: string; index: string; what: string; history_from: string;
  pb: number; pe: number | null; pb_median: number; pb_pct: number; pe_pct: number | null;
  above_ma: boolean; ret_6m: number | null; ret_12m: number | null; vol: number | null; drawdown: number;
  series: { d: string; pb: number }[];
};
type Data = { asof: string; categories: Category[] };
const ts = (d: string) => Date.parse(`${d}T00:00:00Z`);
const move = (n: number | null) => (n == null ? "No data" : signed(n * 100));
const below = (n: number) => `${Math.abs(n * 100).toFixed(1)}%`;

/** Three plain facts about each equity category's index. No score, no ranking, no view on what comes next. */
export function CategoryCompass() {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [key, setKey] = useState("");
  useEffect(() => {
    fetch("/category-compass.json", { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(setData).catch(() => setFailed(true));
  }, []);
  if (failed) return <p role="alert" className="shell pb-16 text-lg">The numbers did not load. Refresh the page to try again.</p>;
  if (!data) return <div className="shell pb-16" aria-busy="true"><Skeleton className="h-[560px] w-full rounded-xl" /><span className="sr-only">Loading the numbers</span></div>;

  const c = data.categories.find((x) => x.key === key) ?? data.categories[0];
  const since = c.history_from.slice(0, 4);
  const rows = c.series.map((p) => ({ date: new Date(ts(p.d)), pb: p.pb, usual: c.pb_median }));
  const facts = [
    { q: "How expensive?", a: c.pb.toFixed(2), what: `Rupees paid for each rupee of net worth. The usual level since ${since} is ${c.pb_median}. It has been lower in ${c.pb_pct}% of weeks.${c.pe != null && c.pe_pct != null ? ` P/E was ${c.pe}, lower in ${c.pe_pct}% of weeks since April 2021.` : ""}` },
    { q: "Which way did it move?", a: move(c.ret_12m), what: `Over 12 months. Over 6 months it was ${move(c.ret_6m)}. The price was ${c.above_ma ? "above" : "below"} its 40 week average.` },
    { q: "How much did it swing?", a: c.vol == null ? "No data" : `${(c.vol * 100).toFixed(0)}% a year`, what: `A larger figure means a bumpier ride. The price was ${below(c.drawdown)} under its 52 week high.` },
  ];
  return (
    <>
      <div className="shell pb-16">
        <p className="mb-5 text-muted-foreground">Data to <strong className="text-foreground">{fullDate(ts(data.asof))}</strong>. It is held back three months, because this page is for learning and not for timing the market.</p>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-8">
          <div role="group" aria-label="Equity categories, largest companies first" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {data.categories.map((x) => (
                <button key={x.key} type="button" aria-pressed={x.key === c.key} onClick={() => { setKey(x.key); track("compass_pick", { category: x.key }); }}
                  className={cn("flex min-h-12 shrink-0 flex-col justify-center lg:w-full rounded-lg border px-4 py-2.5 text-left transition-colors", x.key === c.key ? "border-foreground bg-foreground text-white" : "border-border hover:border-foreground")}>
                  <strong className="text-lg leading-tight whitespace-nowrap">{x.name}</strong>
                  <span className={cn("hidden text-[15px] lg:block", x.key === c.key ? "text-[#c9c3b5]" : "text-muted-foreground")}>{x.what}</span>
                </button>
            ))}
          </div>
          <div className="on-ink min-w-0 rounded-xl bg-foreground p-6 text-white sm:p-8">
            <h2 className="text-3xl font-bold tracking-tight">{c.name}</h2>
            <p className="mt-1 text-[#c9c3b5]">Seen through the {c.index} index</p>
            <dl className="mt-6 grid gap-6 border-t border-white/15 pt-6 sm:grid-cols-3">
              {facts.map((f) => (
                <div key={f.q}>
                  <dt className="text-[15px] text-[#c9c3b5]">{f.q}</dt>
                  <dd><span className="num block text-3xl font-bold tracking-tight">{f.a}</span><span className="num mt-2 block text-[15px] leading-snug text-[#ded9cd]">{f.what}</span></dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-8 text-lg font-bold">Price to book since {monthYear(ts(c.history_from))}</h3>
            <p className="mt-1 flex flex-wrap gap-x-6 text-[15px] text-[#c9c3b5]">
              <span className="flex items-center gap-2"><i aria-hidden className="h-[3px] w-5 rounded-full bg-marigold" />Price to book</span>
              <span className="flex items-center gap-2"><i aria-hidden className="h-[3px] w-5 rounded-full bg-white" />Usual level (median), {c.pb_median}</span>
            </p>
            <div className="mt-3 h-[260px] sm:h-[300px]" role="img" aria-label={`Price to book of the ${c.index} from ${since}, ending at ${c.pb} against a usual ${c.pb_median}.`}>
              <AreaChart key={c.key} data={rows} aspectRatio="auto" style={{ height: "100%" }} animationDuration={600} margin={{ top: 12, right: 14, bottom: 34, left: 40 }}>
                <Grid strokeDasharray="" fadeHorizontal={false} numTicksRows={4} />
                <Area dataKey="pb" stroke="var(--marigold)" fill="var(--marigold)" fillOpacity={0.3} gradientToOpacity={0.05} strokeWidth={2} curve={curveLinear} showHighlight={false} />
                <Area dataKey="usual" stroke="#ffffff" fill="#ffffff" fillOpacity={0} gradientToOpacity={0} strokeWidth={1.5} curve={curveLinear} showHighlight={false} />
                <XAxis numTicks={5} labels={rows.map((r) => String(r.date.getUTCFullYear()))} />
                <YAxis numTicks={4} formatValue={(n) => String(Math.round(n * 10) / 10)} />
                <ChartTooltip showDatePill={false} content={({ point }) => (
                  <div className="px-3.5 py-3 text-[14px] text-foreground">
                    <p className="text-muted-foreground">{fullDate((point.date as Date).getTime())}</p>
                    <p className="flex justify-between gap-6">Price to book <strong className="num">{point.pb as number}</strong></p>
                  </div>
                )} />
              </AreaChart>
            </div>
          </div>
        </div>
      </div>
      <section className="border-y border-border bg-muted">
        <div className="shell py-16">
          <h2 className="text-3xl font-bold tracking-tight">All seven, side by side</h2>
          <p className="mt-3 max-w-[64ch] text-muted-foreground">Listed from the largest companies to the smallest, not in order of merit. Returns are index prices, before dividends, fund costs and tax.</p>
          <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="All seven categories">
            <table className="num w-full min-w-[820px] text-right">
              <thead><tr className="text-[15px] text-muted-foreground">
                {["Category", "Price to book", "Usual level", "Was dearer in", "12 months", "Under 52 week high"].map((h, i) => <th key={h} scope="col" className={cn("border-b border-border py-3 pr-4 font-semibold", !i && "text-left")}>{h}</th>)}
              </tr></thead>
              <tbody>{data.categories.map((x) => (
                <tr key={x.key}>
                  <th scope="row" className="border-b border-border py-4 pr-4 text-left"><strong className="block">{x.name}</strong><span className="text-[15px] font-normal text-muted-foreground">{x.index}</span></th>
                  {[x.pb.toFixed(2), x.pb_median, `${Math.round(100 - x.pb_pct)}% of weeks`, move(x.ret_12m), below(x.drawdown)].map((v, i) => <td key={i} className="border-b border-border py-4 pr-4 whitespace-nowrap">{v}</td>)}
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
