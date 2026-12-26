"use client";

import { ArrowLeft, FileUp, LockKeyhole } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { inr } from "@/lib/format";
import { groupName, groups, type Holding, type Kind, layout, type Lens, month, priceMove, SAMPLE, share, sum } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

const { holdings: FUNDS, from, to, year } = SAMPLE;
const TOTAL = sum(FUNDS), COST = sum(FUNDS, "cost"), MONTH = month(FUNDS);
const LENSES: [Lens, string][] = [["kind", "Fund type"], ["house", "Fund house"], ["plan", "Plan"]];
const FILL: Record<Kind, string> = { equity: "bg-primary text-white", hybrid: "bg-[#a9c5f3] text-foreground", debt: "bg-marigold text-foreground" };
// While one fund is picked, the others step back to a pale shade that keeps their names readable.
const PALE: Record<Kind, string> = { equity: "bg-[#ccdaf0] text-foreground", hybrid: "bg-[#e8effc] text-foreground", debt: "bg-[#ffefc2] text-foreground" };
const rs = (n: number) => `₹${inr(n)}`;
const move = (n: number) => n === 0 ? "No change" : `${n < 0 ? "\u2212" : "+"}₹${inr(Math.abs(n))}`;
const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Choosing a statement. Reading one is not built yet, so nothing is opened and the password is thrown away. */
export function OpenStatement() {
  const [file, setFile] = useState("");
  const [say, setSay] = useState<{ text: string; bad?: boolean } | null>(null);
  const [over, setOver] = useState(false);
  const pick = (f?: File) => {
    if (!f) return;
    const pdf = /\.pdf$/i.test(f.name);
    setFile(pdf ? f.name : "");
    setSay(pdf ? null : { text: "That isn’t a PDF. Choose the PDF that came to your email.", bad: true });
  };
  return (
    <form noValidate className="rounded-xl bg-background p-5 shadow-[0_1px_2px_#1a181314,0_16px_40px_-16px_#0249b133] sm:p-6"
      onSubmit={(e) => { e.preventDefault(); e.currentTarget.reset(); setFile(""); setSay({ text: "This preview can’t read statements yet, so your file was not opened. The portfolio below is a made-up one." }); }}>
      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}
        className={cn("flex min-h-24 cursor-pointer items-center gap-4 rounded-[10px] border-2 border-dashed border-[#a9c5f3] p-4 transition-colors hover:border-primary hover:bg-tint has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary", over && "border-primary bg-tint")}>
        <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
        <FileUp aria-hidden className="size-8 shrink-0 text-primary" strokeWidth={1.75} />
        <span className="min-w-0"><span className="block truncate text-lg font-semibold">{file || "Choose your statement"}</span><span className="block text-base text-muted-foreground">{file ? "Choose a different file" : "The PDF from CAMS or KFintech"}</span></span>
      </label>
      {file && (
        <div className="mt-4 grid items-end gap-3 sm:grid-cols-[1fr_auto]">
          <label className="block font-semibold">Password for the PDF<input type="password" autoComplete="off" className="mt-1.5 block h-12 w-full rounded-[10px] border border-input px-3.5 font-normal focus:border-primary focus:outline-3 focus:outline-tint" /></label>
          <Button type="submit" className="h-12 rounded-[10px] px-6 text-base font-semibold">Show my portfolio</Button>
        </div>
      )}
      <p role="status" className={cn("text-base", say && "mt-4", say?.bad && "text-[#b3170f]")}>{say?.text}</p>
      <p className="mt-4 flex gap-3 text-base text-muted-foreground"><LockKeyhole aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" strokeWidth={1.75} /><span>Your statement opens inside your own browser. The file, the password and your funds are never sent to us.</span></p>
      <details className="mt-4 border-t border-border pt-3 text-base">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-primary">I don’t have a statement</summary>
        <ol className="list-decimal space-y-1.5 pb-1 pl-5">
          <li>Go to the CAMS or KFintech website and ask for a Consolidated Account Statement.</li>
          <li>Use the email address your funds are registered with, and choose a password.</li>
          <li>The PDF comes to that email. Save it and open it here as it is.</li>
        </ol>
      </details>
    </form>
  );
}

function Summary({ lens }: { lens: Lens }) {
  const g = groups(FUNDS, lens), top = g[0], large = FUNDS.filter((h) => h.category === "Large cap");
  const [head, notes] = ({
    kind: [`${share(top.value, TOTAL)} of the money is in equity funds.`, [
      ["Equity funds", "invest mainly in shares."], ["Debt funds", "invest mainly in bonds and other loans."], ["Hybrid funds", "hold a mix, usually of shares and bonds."],
      [`${large.length} of the ${FUNDS.length} funds`, `are large cap funds. Together they hold ${share(sum(large), TOTAL)} of the money.`]]],
    house: [`${share(top.value, TOTAL)} of the money is with one fund house, ${top.name}.`, [
      ["A fund house", "is the company that runs a fund. Its name usually comes first in the fund’s name."], [`The other ${g.length - 1}`, `fund houses hold ${share(TOTAL - top.value, TOTAL)} between them.`]]],
    plan: [`${share(top.value, TOTAL)} of the money is in ${top.name.toLowerCase()}.`, [
      ["A regular plan", "includes a commission for the distributor in its yearly cost."], ["A direct plan", "has no distributor commission. You buy it from the fund house yourself, or through a platform that offers direct plans."], ["Both plans", "of a fund hold the same investments."]]],
  } satisfies Record<Lens, [string, [string, string][]]>)[lens];
  return (
    <>
      <h3 className="text-[26px] leading-[1.15] font-bold tracking-[-0.02em]">{head}</h3>
      <ul className="mt-5 space-y-3 text-base">{notes.map(([b, t]) => <li key={b}><strong className="font-semibold">{b}</strong> <span className="text-muted-foreground">{t}</span></li>)}</ul>
      <p className="mt-5 border-t border-[#dcdad4] pt-4 text-base text-muted-foreground">Pick a block to see that fund.</p>
    </>
  );
}

function Detail({ fund, close }: { fund: Holding; close: () => void }) {
  const rows: [string, string][] = [
    ["Share of your money", share(fund.value, TOTAL)], ["What the units cost", rs(fund.cost)],
    ...(fund.added ? [["You added in November", rs(fund.added)] as [string, string]] : []), ...(fund.out ? [["You took out in November", rs(fund.out)] as [string, string]] : []),
    ["Price change in November", move(priceMove(fund))], ["Plan", fund.plan], ["Fund house", fund.house],
  ];
  return (
    <>
      <p className="text-base text-muted-foreground">{fund.category}</p>
      <h3 className="mt-0.5 text-xl leading-tight font-bold tracking-tight">{fund.name}</h3>
      <p className="num mt-3 text-[34px] leading-none font-bold tracking-[-0.03em]">{rs(fund.value)}</p>
      <dl className="num mt-5 text-base">{rows.map(([t, d]) => <div key={t} className="flex justify-between gap-4 border-t border-[#dcdad4] py-2"><dt className="text-muted-foreground">{t}</dt><dd className="font-semibold">{d}</dd></div>)}</dl>
      <button type="button" onClick={close} className="mt-2 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-primary hover:underline"><ArrowLeft aria-hidden className="size-4" />Back to the summary</button>
    </>
  );
}

/** Every fund is a block sized by its value. The same blocks move when they are grouped another way. */
export function PortfolioMap() {
  const [lens, setLens] = useState<Lens>("kind");
  const [name, setName] = useState<string | null>(null);
  const [width, setWidth] = useState(780);
  const map = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null);
  useLayout(() => {
    const read = () => map.current && setWidth(map.current.clientWidth);
    read();
    const seen = new ResizeObserver(read);
    if (map.current) seen.observe(map.current);
    return () => seen.disconnect();
  }, []);
  const phone = width < 560, height = phone ? 760 : 500;
  const plan = layout(groups(FUNDS, lens), width, height, phone);
  const boxes = new Map(plan.flatMap((g) => g.blocks.map((b) => [b.holding.name, b.box] as const)));
  const fund = FUNDS.find((h) => h.name === name) ?? null;
  const choose = (h: Holding) => {
    setName(h.name === name ? null : h.name);
    // On a phone the details sit under the picture, so bring them into view.
    if (phone && h.name !== name) requestAnimationFrame(() => panel.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  };
  return (
    <section id="portfolio" aria-labelledby="total" className="shell scroll-mt-24 pt-14 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <p className="text-muted-foreground">Sample portfolio on {to} {year}</p>
          <h2 id="total" className="num mt-1 text-[clamp(46px,7vw,84px)] leading-none font-bold tracking-[-0.045em]">{rs(TOTAL)}</h2>
          <p className="num mt-3 text-lg">In {FUNDS.length} funds from {groups(FUNDS, "house").length} fund houses. These units cost {rs(COST)} to buy.</p>
        </div>
        <div role="group" aria-label="Group the funds by" className="flex w-full gap-1 rounded-xl bg-muted p-1 sm:w-auto">
          {LENSES.map(([k, label]) => <button key={k} type="button" aria-pressed={k === lens} onClick={() => { setLens(k); setName(null); }} className={cn("min-h-11 flex-1 rounded-lg px-2 text-base font-semibold whitespace-nowrap transition-colors sm:px-5", k === lens ? "bg-foreground text-white" : "text-muted-foreground hover:text-foreground")}>{label}</button>)}
        </div>
      </div>

      <div className="mt-9 grid gap-6 lg:grid-cols-[minmax(0,1fr)_316px] lg:gap-7">
        <div>
          <div ref={map} className="relative" style={{ height }}>
            {plan.map(({ group, head }) => (
              <p key={`${lens}-${group.name}`} className={cn("absolute animate-in leading-tight duration-500 fade-in", phone && "flex items-baseline gap-2")} style={{ left: head.x, top: head.y, width: head.w }}>
                <span className="num block text-2xl font-bold tracking-tight">{share(group.value, TOTAL)}</span><span className="block truncate text-base text-muted-foreground">{!phone && head.w < 110 ? group.name.replace(/ (funds|plans)$/, "") : group.name}</span>
              </p>
            ))}
            {FUNDS.map((h) => {
              const b = boxes.get(h.name)!, low = b.h < 60 && b.w > 130, on = h.name === name;
              return (
                <button key={h.name} type="button" aria-pressed={on} data-fund={h.name} onClick={() => choose(h)}
                  style={{ left: b.x + 1.5, top: b.y + 1.5, width: b.w - 3, height: b.h - 3 }}
                  className={cn("num absolute flex overflow-hidden rounded-lg p-3 text-left text-base leading-tight transition-[left,top,width,height,background-color,color,filter] duration-600 ease-[cubic-bezier(.16,1,.3,1)] hover:brightness-110 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                    low ? "items-center justify-between gap-2" : "flex-col justify-between", (b.w < 124 || b.h < 90) && "p-2 text-[14px] leading-[1.15]", low && "py-0", b.w < 92 && "p-1.5 text-[13px]", b.w < 78 && "px-1 text-[12.5px]", (name && !on ? PALE : FILL)[h.kind])}>
                  <span className={cn("max-w-full font-semibold", low && "truncate")}>{h.name.replace(/ Fund$/, "")}</span><span className="shrink-0">{share(h.value, TOTAL)}<span className="sr-only">, {rs(h.value)}, in {groupName(h, lens)}</span></span>
                </button>
              );
            })}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-base text-muted-foreground">
            {(["equity", "debt", "hybrid"] as Kind[]).map((k) => <li key={k} className="flex items-center gap-2"><span aria-hidden className={cn("size-3.5 rounded", FILL[k])} /><span className="capitalize">{k}</span></li>)}
            <li>A bigger block means more money</li>
          </ul>
        </div>
        <div ref={panel} aria-live="polite" className="scroll-mb-6 self-start rounded-xl bg-muted p-6 lg:min-h-[500px]">
          <div key={name ?? lens} className="animate-in duration-300 fade-in">{fund ? <Detail fund={fund} close={() => setName(null)} /> : <Summary lens={lens} />}</div>
        </div>
      </div>
    </section>
  );
}

/** Where a month's change came from, set out like a bank statement. */
export function MonthLedger() {
  const m = MONTH, up = m.now >= m.before, fell = m.prices < 0;
  const lines: [string, string, string][] = [
    [`On ${from}`, "", rs(m.before)],
    ["Money you added", `in ${m.addedIn} funds`, `+${rs(m.added)}`],
    ["Money you took out", `from ${m.outOf} fund${m.outOf > 1 ? "s" : ""}`, `\u2212${rs(m.out)}`],
    ["Change in fund prices", `across all ${FUNDS.length} funds`, move(m.prices)],
  ];
  return (
    <section className="bg-foreground text-white">
      <div className="shell grid gap-10 py-16 lg:grid-cols-[6fr_6fr] lg:gap-20 lg:py-20">
        <div>
          <p className="text-[#c9c3b5]">What changed in November</p>
          <h2 className="num mt-2 text-[clamp(32px,4.2vw,50px)] leading-[1.08] font-bold tracking-[-0.03em]">Your total {up ? "went up" : "went down"} by {rs(Math.abs(m.now - m.before))}. <span className="text-marigold">The funds themselves {fell ? "lost" : "gained"} {rs(Math.abs(m.prices))}.</span></h2>
          <p className="mt-5 max-w-[46ch] text-lg text-[#c9c3b5]">A total mixes two things: the money you move, and what the funds do. This keeps them apart. One month says very little about a fund.</p>
        </div>
        <dl className="num self-center">
          {lines.map(([t, small, v]) => <div key={t} className="flex items-baseline justify-between gap-4 border-b border-white/15 py-3.5"><dt className="text-lg">{t}{small && <span className="block text-base text-[#c9c3b5]">{small}</span>}</dt><dd className="text-xl font-semibold whitespace-nowrap sm:text-2xl">{v}</dd></div>)}
          <div className="flex items-baseline justify-between gap-4 pt-4"><dt className="text-lg font-semibold">On {to}</dt><dd className="text-[28px] font-bold tracking-tight whitespace-nowrap sm:text-4xl">{rs(m.now)}</dd></div>
        </dl>
      </div>
    </section>
  );
}

export function FundTable() {
  const most = Math.max(...FUNDS.map((h) => Math.abs(priceMove(h))));
  return (
    <section className="shell py-16 lg:py-20">
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Every fund, largest first</h2>
      <p className="mt-3 max-w-[60ch] text-muted-foreground">“Price change” is what each fund’s price did to your money in November. Money you added or took out is not counted in it.</p>
      <table className="num mt-8 w-full border-collapse text-left">
        <thead><tr className="text-base text-muted-foreground [&>th]:pb-3 [&>th]:font-normal"><th scope="col">Fund</th><th scope="col" className="hidden lg:table-cell">Plan</th><th scope="col" className="hidden text-right lg:table-cell">Cost</th><th scope="col" className="text-right">Value<span className="block text-[15px] lg:hidden">Price change</span></th><th scope="col" className="hidden w-[300px] pl-12 lg:table-cell">Price change in November</th></tr></thead>
        <tbody>
          {FUNDS.map((h) => {
            const p = priceMove(h), w = `${(Math.abs(p) / most) * 50}%`;
            return (
              <tr key={h.name} className="border-t border-border align-top [&>*]:py-3.5">
                <th scope="row" className="pr-4 font-semibold"><span className="flex gap-3"><span aria-hidden className={cn("mt-1.5 size-3.5 shrink-0 rounded", FILL[h.kind])} /><span>{h.name}<span className="block text-base font-normal text-muted-foreground">{h.category}<span className="lg:hidden">, {h.plan.toLowerCase()} plan</span></span></span></span></th>
                <td className="hidden lg:table-cell">{h.plan}</td>
                <td className="hidden text-right lg:table-cell">{rs(h.cost)}</td>
                <td className="text-right font-semibold whitespace-nowrap">{rs(h.value)}<span className="block text-base font-normal text-muted-foreground"><span className="hidden lg:inline">{share(h.value, TOTAL)}</span><span className="lg:hidden"><span className="sr-only">Price change in November </span>{move(p)}</span></span></td>
                <td className="hidden pl-12 lg:table-cell"><span className="flex items-center gap-4"><span aria-hidden className="relative h-5 flex-1 before:absolute before:inset-y-[-6px] before:left-1/2 before:w-px before:bg-input"><span className={cn("absolute inset-y-0", p < 0 ? "right-1/2 rounded-l bg-[#c9c3b5]" : "left-1/2 rounded-r bg-primary")} style={{ width: w }} /></span><span className="w-[72px] text-right">{move(p)}</span></span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
