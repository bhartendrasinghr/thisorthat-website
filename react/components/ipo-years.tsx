"use client";

import { useMemo, useState } from "react";
import { type Column, DataTable, Move } from "@/components/data-table";
import { DataState } from "@/components/data-state";
import { fullDate, inr, monthYear, track } from "@/lib/format";
import { type CohortRow, type Cohorts, cohortStats, day, rupees, signedPct, unadjusted } from "@/lib/ipo";
import { useData } from "@/lib/use-data";
import { cn } from "@/lib/utils";

const columns: Column<CohortRow>[] = [
  { id: "name", label: "Company", value: (r) => r.n, cell: (r) => <>{r.n} <span className="block text-[15px] font-normal text-muted-foreground">{r.s}, {monthYear(day(r.d))}{r.ca ? ", restated for a split or bonus" : ""}</span></> },
  { id: "listed", wide: true, label: "Listed", value: (r) => r.d, cell: (r) => fullDate(day(r.d)) },
  { id: "first", wide: true, label: "First close", value: (r) => r.lc, cell: (r) => `₹${inr(r.lc, 2)}` },
  { id: "last", wide: true, label: "Latest close", value: (r) => r.p, cell: (r) => `₹${inr(r.p, 2)}` },
  { id: "value", label: "₹1 lakh became", value: (r) => r.v, cell: (r) => <strong>{rupees(r.v)}</strong> },
  { id: "change", label: "Change", value: (r) => r.r, cell: (r) => <Move value={r.r} text={signedPct(r.r)} /> },
];

export function IpoYears() {
  const { data, failed } = useData<Cohorts>("ipo-cohorts.json");
  const [year, setYear] = useState("all");
  const [query, setQuery] = useState("");
  const everything = useMemo(() => (data ? Object.values(data.years).flat() : []), [data]);
  const chosen = useMemo(() => (year === "all" ? everything : data?.years[year] ?? []), [data, everything, year]);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? chosen.filter((r) => r.n.toLowerCase().includes(q) || r.s.toLowerCase().includes(q)) : chosen;
  }, [chosen, query]);
  if (!data) return <DataState failed={failed} />;

  const s = cohortStats(chosen);
  const restated = everything.filter((r) => r.ca);
  const lessons = [["NYKAA", "Nykaa"], ["ANANDRATHI", "Anand Rathi Wealth"]].flatMap(([symbol, name]) => restated.filter((r) => r.s === symbol).map((r) => ({ name, raw: 1e5 * (1 + unadjusted(r) / 100), real: r.v })));
  const most = Math.max(...s.bands.map((b) => b.n));
  return (
    <>
      <div className="shell pb-16">
        <div role="group" aria-label="Listing year" className="flex gap-2 overflow-x-auto pb-4">
          {["all", ...Object.keys(data.years).sort()].map((y) => (
            <button key={y} type="button" aria-pressed={y === year} onClick={() => { setYear(y); track("ipo_year", { year: y }); }}
              className={cn("num min-h-12 shrink-0 rounded-lg border px-4 text-lg font-bold", y === year ? "border-foreground bg-foreground text-white" : "border-border hover:border-foreground")}>
              {y === "all" ? "All years" : y} <span className="font-normal opacity-75">{y === "all" ? everything.length : data.years[y].length}</span>
            </button>
          ))}
        </div>
        <div className="on-ink grid gap-10 rounded-xl bg-foreground p-6 text-white sm:p-8 lg:grid-cols-2 lg:gap-16" aria-live="polite">
          <div>
            <h2 className="max-w-[26ch] text-xl font-semibold text-[#ded9cd]">₹1,00,000 in the typical company listed {year === "all" ? `since ${monthYear(day(everything.reduce((a, r) => (r.d < a ? r.d : a), everything[0].d)))}` : `in ${year}`} became</h2>
            <p className="num mt-3 text-[clamp(44px,7vw,72px)] leading-none font-bold tracking-[-0.03em]">{s.value >= 1e5 ? rupees(s.value) : `₹${inr(Math.round(s.value / 100) * 100)}`}</p>
            <p className="num mt-4 max-w-[48ch] text-[#c9c3b5]">{signedPct(s.median)} at the middle: half did better, half did worse. Measured from the close on the first day of trading to the close on {fullDate(day(data.priced_at))}.</p>
          </div>
          <div>
            <h3 className="text-xl font-semibold text-[#ded9cd]">Where all {s.n} ended up</h3>
            <ul className="mt-4 space-y-4">
              {s.bands.map((b) => (
                <li key={b.label}>
                  <div className="flex justify-between gap-4"><span>{b.label}</span><strong className="num">{b.n}</strong></div>
                  <div aria-hidden className="mt-1.5 h-2.5 overflow-hidden rounded-[4px] bg-white/10"><div className="h-full rounded-[4px] bg-marigold transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${(100 * b.n) / most}%` }} /></div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <section className="shell pb-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-5">
          <div><h2 className="text-3xl font-bold tracking-tight">{year === "all" ? "Every listing" : `Listed in ${year}`}</h2><p className="mt-2 max-w-[60ch] text-muted-foreground">Newest first. Press a heading to sort by it. The first close is the first price an ordinary buyer could get, not the IPO issue price.</p></div>
          <label className="grid w-full gap-1.5 text-[15px] font-semibold sm:w-72">Find a company<input type="search" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} className="h-12 w-full rounded-lg border border-input bg-background px-4 text-base font-normal outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/20" /></label>
        </div>
        <DataTable rows={rows} columns={columns} sortBy="listed" label="IPO listings" noun="listing" empty="No company matches that. Try fewer letters, or All years." />
      </section>

      {lessons.length > 0 && (
        <section className="border-y border-border bg-muted">
          <div className="shell py-16">
            <h2 className="text-3xl font-bold tracking-tight">A bonus issue is not a crash</h2>
            <p className="mt-3 max-w-[66ch] text-muted-foreground">When a company issues bonus shares or splits its stock, the price of one share falls and the number you hold rises to match. You have lost nothing, but a raw price history does not know that. {restated.length} of the {everything.length} companies here needed this correction.</p>
            <div className="mt-8 grid gap-10 md:grid-cols-2">
              {lessons.map((l) => (
                <div key={l.name} className="border-t border-foreground/20 pt-5">
                  <h3 className="text-xl font-bold">{l.name}</h3>
                  <dl className="num mt-4 grid grid-cols-2 gap-6">
                    <div><dt className="text-muted-foreground">₹1 lakh, uncorrected</dt><dd className="text-2xl font-bold text-muted-foreground">{rupees(l.raw)}</dd></div>
                    <div><dt className="text-muted-foreground">₹1 lakh, corrected</dt><dd className="text-2xl font-bold">{rupees(l.real)}</dd></div>
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      <p className="sr-only">Prices pulled on {fullDate(day(data.pulled))}.</p>
    </>
  );
}
