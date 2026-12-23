"use client";

import { Command as CommandPrimitive } from "cmdk";
import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Choice } from "@/components/calc/kit";
import { type Column, DataTable, Move } from "@/components/data-table";
import { DataState } from "@/components/data-state";
import { Command, CommandItem, CommandList } from "@/components/ui/command";
import { fullDate, inr, monthYear, track } from "@/lib/format";
import { type CheckRow, checkerStats, day, findIpos, growth, type Ipo, pct, readChecker, rupees } from "@/lib/ipo";
import { useData } from "@/lib/use-data";
import { cn } from "@/lib/utils";

/** Companies people ask about, by the name they use. A symbol that leaves the data simply drops out. */
const KNOWN: Record<string, string> = { LICI: "LIC", ZOMATO: "Zomato", ETERNAL: "Eternal (Zomato)", PAYTM: "Paytm", TATATECH: "Tata Technologies", MAZDOCK: "Mazagon Dock", SWIGGY: "Swiggy", DMART: "DMart", IRCTC: "IRCTC", BAJAJHFL: "Bajaj Housing Finance", HYUNDAI: "Hyundai" };
const AMOUNTS = [10000, 25000, 50000, 100000].map((value) => ({ value, label: value === 100000 ? "₹1 lakh" : `₹${inr(value)}` }));
const SHOW: Record<string, [string, (r: Ipo) => boolean]> = {
  all: ["All of them", () => true],
  ahead: ["Ahead of the Nifty", (r) => r.ahead],
  behind: ["Behind the Nifty", (r) => !r.ahead],
  below: ["Below the issue price", (r) => r.sinceIssue <= 0],
  ten: ["10 times or more", (r) => r.sinceIssue >= 9],
};
const selectBox = "h-12 rounded-lg border border-input bg-background px-3 text-base font-semibold";

export function IpoCheck() {
  const { data, failed } = useData<{ priced_at: string; rows: CheckRow[] }>("ipo-checker.json");
  const all = useMemo(() => (data ? readChecker(data) : []), [data]);
  const [symbol, setSymbol] = useState("LICI");
  const [amount, setAmount] = useState(10000);
  const [year, setYear] = useState("");
  const [show, setShow] = useState("all");
  const result = useRef<HTMLDivElement>(null);
  useEffect(() => { try { const last = localStorage.getItem("ipo-last"); if (last) setSymbol(last); } catch { /* storage is off */ } }, []);

  const pick = (s: string, scroll = false) => {
    setSymbol(s);
    track("ipo_pick", { symbol: s });
    try { localStorage.setItem("ipo-last", s); } catch { /* storage is off */ }
    if (scroll) result.current?.scrollIntoView({ block: "start" });
  };
  const rows = useMemo(() => all.filter((r) => (!year || r.listed.startsWith(year)) && SHOW[show][1](r)), [all, year, show]);
  const columns = useMemo<Column<Ipo>[]>(() => [
    { id: "name", label: "Company", value: (r) => r.name, cell: (r) => <button type="button" onClick={() => pick(r.symbol, true)} className="min-h-8 text-left underline decoration-foreground/25 underline-offset-4 hover:text-primary hover:decoration-primary">{r.name}</button> },
    { id: "listed", wide: true, label: "Listed", value: (r) => r.listed, cell: (r) => fullDate(day(r.listed)) },
    { id: "issue", wide: true, label: "Issue price", value: (r) => r.issue, cell: (r) => `₹${inr(r.issue, 2)}` },
    { id: "first", wide: true, label: "Listing day", value: (r) => r.listingDay, cell: (r) => <Move value={r.listingDay} text={pct(r.listingDay)} /> },
    { id: "since", label: "Since issue", value: (r) => r.sinceIssue, cell: (r) => <Move value={r.sinceIssue} text={growth(r.sinceIssue)} /> },
    { id: "nifty", label: "Nifty, same period", value: (r) => r.nifty, cell: (r) => <Move value={r.nifty} text={pct(r.nifty)} /> },
    { id: "year", wide: true, label: "Per year", value: (r) => r.perYear, cell: (r) => (r.perYear == null ? <span className="text-muted-foreground">Under a year</span> : <Move value={r.perYear} text={pct(r.perYear, 1)} />) },
  ], []);
  if (!data || !all.length) return <DataState failed={failed} />;

  const ipo = all.find((r) => r.symbol === symbol) ?? all.find((r) => r.symbol === "LICI") ?? all[0];
  const s = checkerStats(all);
  const years = [...new Set(all.map((r) => r.listed.slice(0, 4)))].sort().reverse();
  const first = all.reduce((a, r) => (r.listed < a ? r.listed : a), all[0].listed);
  const gap = Math.round(Math.abs(ipo.sinceIssue - ipo.nifty) * 100);
  const most = Math.max(amount * (1 + ipo.sinceIssue), amount * (1 + ipo.nifty), amount);
  return (
    <>
      <div className="shell pb-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="space-y-8">
            <Finder all={all} onPick={(r) => pick(r.symbol)} />
            <div>
              <p id="known" className="font-semibold">Or pick one people ask about</p>
              <div role="group" aria-labelledby="known" className="mt-2 -ml-2.5 flex flex-wrap gap-1">
                {Object.keys(KNOWN).flatMap((k) => all.filter((r) => r.symbol === k)).map((r) => (
                  <button key={r.symbol} type="button" aria-pressed={r.symbol === ipo.symbol} onClick={() => pick(r.symbol)}
                    className="min-h-11 rounded-lg px-2.5 font-semibold underline decoration-foreground/25 underline-offset-[5px] hover:decoration-primary aria-pressed:bg-foreground aria-pressed:text-white aria-pressed:no-underline">{KNOWN[r.symbol]}</button>
                ))}
              </div>
            </div>
            <Choice label="If you had put in" value={amount} options={AMOUNTS} onChange={setAmount} />
          </div>

          <div ref={result} aria-live="polite" className="on-ink min-w-0 scroll-mt-24 rounded-xl bg-foreground p-6 text-white sm:p-8">
            <h2 className="text-3xl font-bold tracking-tight">{ipo.name}</h2>
            <p className="num mt-1 text-[#c9c3b5]">{ipo.symbol}. Listed {fullDate(day(ipo.listed))} at an issue price of ₹{inr(ipo.issue, 2)}</p>
            <div className="mt-7 space-y-5">
              {([["This IPO", ipo.sinceIssue, "bg-marigold"], ["The Nifty 50, same period", ipo.nifty, "bg-white/70"]] as const).map(([label, r, fill]) => (
                <div key={label}>
                  <p className="flex flex-wrap items-baseline justify-between gap-x-4"><span className="text-[#ded9cd]">{label}</span><span className="num"><strong className="text-2xl font-bold">{rupees(amount * (1 + r))}</strong> <span className="text-[#c9c3b5]">{growth(r)}</span></span></p>
                  <div aria-hidden className="mt-2 h-3 overflow-hidden rounded-[4px] bg-white/10"><div className={cn("h-full rounded-[4px] transition-[width] duration-500 motion-reduce:transition-none", fill)} style={{ width: `${(100 * amount * (1 + r)) / most}%` }} /></div>
                </div>
              ))}
            </div>
            <p className="num mt-6 text-lg">
              {gap === 0 ? "It moved level with the index." : `${ipo.ahead ? "Ahead of" : "Behind"} the index by ${inr(gap)} percentage points.`}{ipo.years < 1 && " It listed less than a year ago, so this is a short stretch to judge by."}
            </p>
            <dl className="mt-6 grid gap-5 border-t border-white/15 pt-6 sm:grid-cols-3">
              {[
                ["Listing day", pct(ipo.listingDay), "Close against the issue price"],
                ["Bought on day one", ipo.fromListing == null ? "No data" : rupees(amount * (1 + ipo.fromListing)), `${pct(ipo.fromListing)} from the first close`],
                ["Per year", ipo.perYear == null ? "Too early" : pct(ipo.perYear, 1), ipo.perYear == null ? "Listed under a year ago" : "Since the issue price"],
              ].map(([q, a, what]) => (
                <div key={q}><dt className="text-[15px] text-[#c9c3b5]">{q}</dt><dd><span className="num block text-2xl font-bold tracking-tight">{a}</span><span className="num mt-1 block text-[15px] text-[#ded9cd]">{what}</span></dd></div>
              ))}
            </dl>
            {ipo.adjusted && <p className="mt-6 text-[15px] text-[#c9c3b5]">Restated for {ipo.adjusted}, so the figures compare like with like.</p>}
          </div>
        </div>
      </div>

      <section className="border-y border-border bg-muted">
        <div className="shell py-16">
          <h2 className="max-w-[24ch] text-3xl font-bold tracking-tight">All {all.length} IPOs since {monthYear(day(first))}, in four numbers</h2>
          <dl className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [s.up, "closed above the issue price on listing day"],
              [s.below, "now trade at or below the issue price"],
              [s.ahead, "are ahead of the Nifty 50 over the same period"],
              [s.olderAhead, `of the ${s.older} listed three or more years ago are ahead of it`],
            ].map(([n, what]) => <div key={what as string} className="flex flex-col-reverse justify-end border-t border-foreground/20 pt-4"><dt className="mt-1 max-w-[28ch] text-muted-foreground">{what}</dt><dd className="num text-5xl font-bold tracking-tight">{n}%</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="shell py-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-5">
          <div><h2 className="text-3xl font-bold tracking-tight">Every IPO</h2><p className="mt-2 text-muted-foreground">Newest first. Press a heading to sort by it, or a name to see it above.</p></div>
          <div className="flex flex-wrap gap-4">
            <label className="grid gap-1.5 text-[15px] font-semibold">Year<select value={year} onChange={(e) => setYear(e.target.value)} className={selectBox}><option value="">All years</option>{years.map((y) => <option key={y}>{y}</option>)}</select></label>
            <label className="grid gap-1.5 text-[15px] font-semibold">Show<select value={show} onChange={(e) => setShow(e.target.value)} className={selectBox}>{Object.entries(SHOW).map(([k, [t]]) => <option key={k} value={k}>{t}</option>)}</select></label>
          </div>
        </div>
        <DataTable rows={rows} columns={columns} sortBy="listed" label="Every IPO" noun="IPO" empty="No IPO fits both choices. Try another year." />
        <p className="mt-8 max-w-[86ch] text-[15px] text-muted-foreground">
          NSE issue prices, listing-day closes and closing prices on {fullDate(day(data.priced_at))}, restated for bonus issues and splits. The Nifty 50 is measured from each listing date through the UTI Nifty 50 Index Fund NAV. {s.noDay > 0 && `${s.noDay} IPOs have no listing-day data. `}Delisted and demerged companies are left out.
        </p>
      </section>
    </>
  );
}

function Finder({ all, onPick }: { all: Ipo[]; onPick: (r: Ipo) => void }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const found = useMemo(() => findIpos(all, query), [all, query]);
  useEffect(() => {
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);
  const panel = open && query.trim() !== "";
  return (
    <div ref={box} className="relative">
      <Command shouldFilter={false} label="Company name or NSE symbol" className="overflow-visible bg-transparent" onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
        <p aria-hidden className="mb-2 font-semibold">Company name or NSE symbol</p>
        <div className="flex h-14 items-center gap-3 rounded-xl border border-input bg-background px-4 focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/20">
          <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
          <CommandPrimitive.Input value={query} onValueChange={(v) => { setQuery(v); setOpen(true); }} onFocus={() => setOpen(true)} aria-label="Company name or NSE symbol"
            placeholder="LIC, Swiggy, Tata Technologies" className="h-full min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-muted-foreground" />
        </div>
        <div className={cn("absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-border bg-popover shadow-[0_16px_40px_-16px_rgb(26_24_19/0.28)]", !panel && "hidden")}>
          <CommandList className="max-h-[min(420px,56vh)] p-2">
            {!found.length && <p className="p-4 text-muted-foreground">No match. Try the NSE symbol, or fewer letters.</p>}
            {found.map((r) => (
              <CommandItem key={r.symbol} value={r.symbol} onSelect={() => { onPick(r); setQuery(""); setOpen(false); }} className="flex-col items-start gap-0 rounded-lg px-3 py-2.5 data-[selected=true]:bg-tint">
                <span className="text-base font-semibold">{r.name}</span><span className="num text-[14px] text-muted-foreground">{r.symbol}, listed {monthYear(day(r.listed))}</span>
              </CommandItem>
            ))}
          </CommandList>
        </div>
      </Command>
    </div>
  );
}
