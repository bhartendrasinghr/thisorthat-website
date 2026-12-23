"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { FilterRow } from "@/components/filter-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import data from "@/content/fund-categories.json";

const FAMILIES = [
  { key: "equity", label: "Equity", says: "Buys shares. The most growth over long stretches, and the hardest falls." },
  { key: "debt", label: "Debt", says: "Lends money. Steadier, and the risks are borrowers not repaying and interest rates moving." },
  { key: "hybrid", label: "Hybrid", says: "Holds both. How far it falls depends on how much equity it carries." },
  { key: "lifecycle", label: "Life cycle", says: "Shifts from equity to debt as your goal date gets closer." },
  { key: "passive", label: "Passive", says: "Tracks an index or a commodity price instead of picking." },
] as const;
type Family = (typeof FAMILIES)[number]["key"];

/** Categories with a page of their own. */
const DEEPER: Record<string, [string, string]> = {
  "Multi cap": ["multicap-vs-flexicap.html", "How this differs from flexi cap, and what these funds hold"],
  "Flexi cap": ["multicap-vs-flexicap.html", "How this differs from multi cap, and what these funds hold"],
};

export function FundCategories() {
  const [family, setFamily] = useState<Family>("equity");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());

  // Links from other pages arrive as ?q=small%20cap
  useEffect(() => {
    const asked = new URLSearchParams(location.search).get("q")?.trim();
    if (!asked) return;
    setQ(asked);
    const exact = data.find((c) => c.name.toLowerCase() === asked.toLowerCase());
    if (exact) setOpen(new Set([exact.name]));
  }, []);

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = words.length
    ? data.filter((c) => { const text = `${c.name} ${c.note} ${c.rule} ${c.bm} ${c.fam}`.toLowerCase(); return words.every((w) => text.includes(w)); })
        .sort((a, b) => Number(b.name.toLowerCase().includes(q.trim().toLowerCase())) - Number(a.name.toLowerCase().includes(q.trim().toLowerCase())))
    : data.filter((c) => c.fam === family);
  const toggle = (name: string, on: boolean) => setOpen((old) => {
    if (old.has(name) === on) return old;
    const next = new Set(old);
    if (on) next.add(name); else next.delete(name);
    return next;
  });
  const allOpen = list.length > 0 && list.every((c) => open.has(c.name));

  return (
    <div>
      <div className="relative max-w-xl">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label={`Search all ${data.length} fund categories`} placeholder="Search: small cap, duration, gilt" className="h-14 bg-background pl-12 text-lg shadow-none md:text-lg" />
      </div>
      <div className="mt-5">
        <FilterRow label="Family of funds" value={words.length ? ("" as Family) : family} onChange={(k) => { setFamily(k); setQ(""); }}
          options={FAMILIES.map((f) => ({ key: f.key, label: f.label, count: data.filter((c) => c.fam === f.key).length }))} />
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p aria-live="polite" className="text-lg">{words.length ? `${list.length} of ${data.length} categories match "${q.trim()}".` : FAMILIES.find((f) => f.key === family)!.says}</p>
        {list.length > 1 && <Button type="button" variant="ghost" className="-mx-3 h-11 px-3 text-base text-primary hover:text-primary" onClick={() => setOpen(allOpen ? new Set() : new Set(list.map((c) => c.name)))}>{allOpen ? "Close all" : "Open all"}</Button>}
      </div>

      {list.length === 0 ? (
        <p className="mt-4 rounded-xl bg-muted p-6">Nothing matches. Try one word, such as <strong>mid</strong>, <strong>gold</strong> or <strong>hybrid</strong>.</p>
      ) : (
        <>
          <div aria-hidden className="mt-4 hidden grid-cols-[minmax(0,5fr)_3fr_3fr_3fr_1.5rem] gap-6 border-b border-foreground/25 pb-3 text-[15px] font-semibold text-muted-foreground md:grid"><span>Category</span><span>Usual risk label</span><span>Growth a year, 10 years</span><span>Worst 12 months</span><span /></div>
          <ul className="mt-4 border-t border-border md:mt-0 md:border-t-0">
            {list.map((c) => (
              <li key={c.name} className="border-b border-border">
                <details className="group" open={open.has(c.name)} onToggle={(e) => toggle(c.name, e.currentTarget.open)}>
                  <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_1.5rem] items-center gap-x-6 gap-y-3 py-5 hover:text-primary md:grid-cols-[minmax(0,5fr)_3fr_3fr_3fr_1.5rem] [&::-webkit-details-marker]:hidden">
                    <span className="text-xl leading-tight font-bold">{c.name}{c.note && <span className="mt-1 block text-[15px] font-normal text-muted-foreground">{c.note}</span>}</span>
                    <span aria-hidden className="text-2xl leading-none text-primary transition-transform duration-200 group-open:rotate-45 md:order-last">+</span>
                    <span className="num col-span-2 grid grid-cols-3 gap-3 text-foreground md:col-span-3 md:gap-6">
                      {[["Risk label", c.risk], ["Growth a year", c.growth.replace(/^~/, "About ")], ["Worst 12 months", c.worst]].map(([k, v]) => <span key={k} className="leading-snug"><span className="block text-[14px] text-muted-foreground md:sr-only">{k}</span>{v}</span>)}
                    </span>
                  </summary>
                  <dl className="grid gap-6 rounded-xl bg-muted p-6 md:grid-cols-3 md:gap-8">
                    <div><dt className="font-bold">What it must hold</dt><dd className="mt-1">{c.rule}.</dd></div>
                    <div><dt className="font-bold">What it is measured against</dt><dd className="mt-1">{c.whyBm}</dd></div>
                    <div><dt className="font-bold">Why it falls as far as it does</dt><dd className="mt-1">{c.whyVol}</dd></div>
                  </dl>
                  {DEEPER[c.name] && <p className="pt-4"><a href={DEEPER[c.name][0]} className="font-semibold text-primary underline underline-offset-4">{DEEPER[c.name][1]}</a></p>}
                  <div className="h-6" />
                </details>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
