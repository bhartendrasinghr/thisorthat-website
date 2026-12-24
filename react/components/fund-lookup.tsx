"use client";

import { X } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { FallFigure } from "@/components/fall-figure";
import { FundSearch } from "@/components/fund-search";
import { GrowthChart, SERIES } from "@/components/growth-chart";
import { Skeleton } from "@/components/ui/skeleton";
import { fullDate, inr, monthYear, signed } from "@/lib/format";
import { cleanCategory, type Fund, type FundIndex, readIndex } from "@/lib/fund-index";
import { deepestFall, lagCut, parseSeries, type Point, rollingWindows, sipReturn, worstTwelveMonths, yearlyReturn } from "@/lib/fund-math";
import { cn } from "@/lib/utils";

type History = { status: "loading" } | { status: "error" } | { status: "ready"; pts: Point[] };
/** Fewer NAVs than this and any figure would mislead. */
const MIN_POINTS = 60;

function summarise(pts: Point[]) {
  return {
    returns: [1, 3, 5, 10].map((y) => yearlyReturn(pts, y)),
    worst: worstTwelveMonths(pts), fall: deepestFall(pts), sip: sipReturn(pts, 5), rolling: rollingWindows(pts, 3),
    first: pts[0][0], nav: pts[pts.length - 1], count: pts.length,
  };
}
type Summary = ReturnType<typeof summarise>;

const Pct = ({ v }: { v: number }) => <span className={cn("num text-xl font-bold", v < 0 && "text-destructive")}>{signed(v)}</span>;
const NotYet = () => <span className="text-[15px] text-muted-foreground">Not that old yet</span>;
const Note = ({ children }: { children: ReactNode }) => <span className="num mt-0.5 block text-[14px] leading-snug text-muted-foreground">{children}</span>;

const GROUPS: { title: string; note: string; rows: { label: string; cell: (s: Summary) => ReactNode }[] }[] = [
  {
    title: "The returns", note: "A year, compounded. Past returns, not a forecast.",
    rows: ["Last 1 year", "Last 3 years", "Last 5 years", "Last 10 years"].map((label, i) => ({
      label, cell: (s) => { const r = s.returns[i]; return r === null ? <NotYet /> : <Pct v={r} />; },
    })),
  },
  {
    title: "The hard parts", note: "What someone holding it had to sit through.",
    rows: [
      { label: "Worst 12 months", cell: ({ worst }) => worst ? <><Pct v={worst.pct} /><Note>{monthYear(worst.from)} to {monthYear(worst.to)}</Note></> : <NotYet /> },
      { label: "Deepest fall", cell: ({ fall }) => fall ? <><Pct v={fall.pct} /><Note>{monthYear(fall.peak)} to {monthYear(fall.trough)}</Note></> : <span className="text-[15px]">No fall on record</span> },
      { label: "Time to come back", cell: ({ fall }) => !fall ? <span className="text-[15px]">Nothing to recover</span>
        : fall.months === null ? <span className="font-semibold">Not back yet</span>
        : <><span className="num text-xl font-bold">{fall.months < 1 ? "Under a month" : `${fall.months} ${fall.months === 1 ? "month" : "months"}`}</span><Note>from the lowest point</Note></> },
    ],
  },
  {
    title: "Monthly investing", note: "₹10,000 every month for the last 5 years.",
    rows: [
      { label: "Return on a monthly SIP", cell: ({ sip }) => sip ? <><Pct v={sip.pct} /><Note>a year</Note></> : <NotYet /> },
      { label: "What it became", cell: ({ sip }) => sip ? <><span className="num text-xl font-bold">₹{inr(sip.value)}</span><Note>from ₹{inr(sip.invested)} paid in</Note></> : <NotYet /> },
    ],
  },
  {
    title: "Every 3-year stretch", note: "One number can be luck. This is every start date the fund has had.",
    rows: [
      { label: "Lowest to highest", cell: ({ rolling: r }) => r ? <><span className="num text-xl font-bold whitespace-nowrap">{signed(r.low)} <span className="font-normal text-muted-foreground">to</span> {signed(r.high)}</span><Note>a year</Note></> : <NotYet /> },
      { label: "The middle one", cell: ({ rolling: r }) => r ? <><Pct v={r.median} /><Note>a year</Note></> : <NotYet /> },
      { label: "How many lost money", cell: ({ rolling: r }) => r ? <><span className="num text-xl font-bold">{r.lossPct === 0 ? "None" : r.lossPct < 1 ? "Under 1%" : `${r.lossPct.toFixed(0)}%`}</span><Note>of {inr(r.count)} start dates</Note></> : <NotYet /> },
    ],
  },
];

export function FundLookup() {
  const [index, setIndex] = useState<FundIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [category, setCategory] = useState<string | null>(null);
  const [picked, setPicked] = useState<Fund[]>([]);
  const [history, setHistory] = useState<Record<string, History>>({});

  const load = useCallback(async (code: string) => {
    setHistory((h) => ({ ...h, [code]: { status: "loading" } }));
    try {
      const r = await fetch(`https://api.mfapi.in/mf/${code}`);
      if (!r.ok) throw new Error(String(r.status));
      const pts = parseSeries((await r.json()).data ?? []);
      setHistory((h) => ({ ...h, [code]: { status: "ready", pts } }));
    } catch {
      setHistory((h) => ({ ...h, [code]: { status: "error" } }));
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const idx = readIndex(await (await fetch("/fund-index.json", { cache: "no-cache" })).json());
        setIndex(idx);
        // ?fund= comes from the homepage search, &vs= from a shared comparison, #category from the planner.
        const q = new URLSearchParams(location.search);
        const wanted = [q.get("fund"), q.get("vs")].flatMap((c) => idx.funds.filter((f) => f.code === c));
        setPicked(wanted);
        wanted.forEach((f) => load(f.code));
        const hash = cleanCategory(decodeURIComponent(location.hash.slice(1))).toLowerCase();
        const cat = hash && idx.categories.find((c) => c.name.toLowerCase() === hash);
        if (cat) setCategory(cat.name);
      } catch {
        setFailed(true);
      }
    })();
  }, [load]);

  const choose = (next: Fund[]) => {
    setPicked(next);
    const q = new URLSearchParams();
    next.forEach((f, i) => q.set(i ? "vs" : "fund", f.code));
    window.history.replaceState(null, "", location.pathname + (next.length ? `?${q}` : ""));
  };
  const pick = (f: Fund) => {
    if (picked.some((p) => p.code === f.code)) return;
    choose([...picked, f].slice(-2)); // two at a time: a third column is unreadable on a phone
    if (history[f.code]?.status !== "ready") load(f.code);
  };

  const shown = useMemo(() => picked.map((fund) => {
    const h = history[fund.code];
    const pts = h?.status === "ready" && h.pts.length >= MIN_POINTS ? h.pts : null;
    return { fund, h, pts, summary: pts && summarise(pts) };
  }), [picked, history]);
  const chartable = useMemo(() => shown.flatMap((s) => (s.pts ? [{ name: s.fund.name, pts: s.pts }] : [])), [shown]);
  const loading = shown.some((s) => !s.h || s.h.status === "loading");

  return (
    <>
      <section className="bg-linear-to-b from-tint to-background">
        <div className={cn("shell", picked.length ? "pt-8 pb-8 sm:pt-10" : "pt-14 pb-10 sm:pt-20")}>
          <h1 className={cn("font-bold", picked.length ? "text-[28px] tracking-tight sm:text-4xl" : "max-w-[15ch] text-[clamp(40px,6.4vw,72px)] leading-[1.02] tracking-[-0.035em]")}>What did this fund actually do?</h1>
          {picked.length === 0 && <p className="mt-5 max-w-[58ch] text-lg text-[#3d3a32] sm:text-xl">
            The returns, and the parts most tools leave out: its worst twelve months, its deepest fall, and how long it took to come back.
          </p>}
          <div className={picked.length ? "mt-5" : "mt-9"}>
            <FundSearch index={index} failed={failed} category={category} onCategory={setCategory} onPick={pick} browse={picked.length === 0}
              placeholder={picked.length ? "Add a second fund to compare" : "Fund or fund house"} />
          </div>
        </div>
      </section>

      <div className="shell pb-20" aria-live="polite" aria-busy={loading}>
        {picked.length === 0 ? (
          <section className="grid items-center gap-10 border-t border-border pt-12 lg:grid-cols-[5fr_7fr]">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Returns don&apos;t show you the falls</h2>
              <p className="mt-4 max-w-[48ch] text-muted-foreground">
                Two funds can end at the same place and feel completely different to hold. One falls 15% and is back in five months.
                The other falls 40% and takes four years.
              </p>
              <p className="mt-3 max-w-[48ch] text-muted-foreground">Look up a fund and you&apos;ll see the return and the falls along the way.</p>
            </div>
            <FallFigure />
          </section>
        ) : (
          <>
            {loading && chartable.length === 0 && <div className="pt-4"><Skeleton className="h-8 w-64" /><Skeleton className="mt-6 h-[380px] w-full rounded-xl" /><p className="sr-only">Loading the fund&rsquo;s history</p></div>}
            {chartable.length > 0 && <div className="pt-4"><GrowthChart funds={chartable} /></div>}

            <table className="mt-14 block w-full table-fixed border-collapse text-left sm:table">
              <caption className="sr-only">What each fund did</caption>
              <thead className="block border-b-2 border-foreground align-bottom sm:table-header-group">
                <tr className="flex sm:table-row">
                  <th className="hidden w-[34%] sm:table-cell"><span className="sr-only">Measure</span></th>
                  {shown.map(({ fund, summary }, i) => (
                    <th key={fund.code} scope="col" className="min-w-0 flex-1 pr-3 pb-4 align-top font-normal sm:pr-6">
                      <span className="flex items-start justify-between gap-2">
                        <span aria-hidden className="mt-3 block h-1 w-8 rounded-full" style={{ background: SERIES[i] }} />
                        <button type="button" onClick={() => choose(picked.filter((p) => p !== fund))} aria-label={`Remove ${fund.name}`}
                          className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"><X aria-hidden className="size-5" /></button>
                      </span>
                      <span className="mt-1 block text-lg leading-tight font-bold sm:text-xl">{fund.name}</span>
                      <Note>{fund.category}</Note>
                      {summary && <Note>{fund.plans}. NAV ₹{inr(summary.nav[1], 2)} on {fullDate(summary.nav[0])}</Note>}
                    </th>
                  ))}
                </tr>
              </thead>
              {shown.some((s) => s.h?.status === "error" || (s.h?.status === "ready" && !s.pts)) && (
                <tbody className="block sm:table-row-group"><tr className="flex sm:table-row"><td className="hidden sm:table-cell" />{shown.map(({ fund, h, pts }) => (
                  <td key={fund.code} className="flex-1 py-5 pr-4 align-top text-[15px]">
                    {h?.status === "error" && <>The price history did not load. <button type="button" onClick={() => load(fund.code)} className="min-h-10 font-semibold text-primary underline underline-offset-4">Try again</button></>}
                    {h?.status === "ready" && !pts && "Too new to say anything useful yet."}
                  </td>))}</tr></tbody>
              )}
              {shown.some((s) => s.summary) && GROUPS.map((g) => (
                <tbody key={g.title} className="block sm:table-row-group">
                  <tr className="flex sm:table-row"><th scope="colgroup" colSpan={shown.length + 1} className="pt-10 pb-3 font-normal">
                    <span className="block text-xl font-bold tracking-tight">{g.title}</span>
                    <span className="block text-[15px] text-muted-foreground">{g.note}</span>
                  </th></tr>
                  {g.rows.map((r) => (
                    <tr key={r.label} className="flex flex-wrap border-t border-border py-3 sm:table-row sm:py-0">
                      <th scope="row" className="w-full pb-1 text-[15px] font-semibold sm:w-auto sm:py-4 sm:pr-6 sm:align-baseline sm:text-base">{r.label}</th>
                      {shown.map(({ fund, summary }) => (
                        <td key={fund.code} className="min-w-0 flex-1 basis-0 pr-3 sm:py-4 sm:align-baseline">{summary ? r.cell(summary) : <span aria-hidden className="text-muted-foreground">&ndash;</span>}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
            {shown.some((s) => s.summary) && (
              <p className="mt-8 max-w-[75ch] text-[15px] text-muted-foreground">
                Worked out from every daily NAV since each fund began. We hold prices back three months (this runs to {fullDate(lagCut())}),
                because this page is for learning, not timing. Two funds side by side is a comparison of facts, not a ranking.
              </p>
            )}
          </>
        )}
      </div>
    </>
  );
}
