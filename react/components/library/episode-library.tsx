"use client";

import { useEffect, useMemo, useState } from "react";
import { FilterRow } from "@/components/filter-row";
import { EpisodeCard, facts } from "@/components/library/cards";
import { SearchBox } from "@/components/library/search-box";
import { Button } from "@/components/ui/button";
import type { Card } from "@/lib/library";
import { matches } from "@/lib/library-text";

const SORTS = { latest: "Latest first", oldest: "Oldest first", watched: "Most watched first" };
type Sort = keyof typeof SORTS;
const STEP = 24;

export function EpisodeLibrary({ all }: { all: Card[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState<Sort>("latest");
  const [shown, setShown] = useState(STEP);
  const cats = useMemo(() => {
    const n = new Map<string, number>();
    for (const e of all) n.set(e.cat, (n.get(e.cat) ?? 0) + 1);
    return [...n].sort((a, b) => b[1] - a[1]);
  }, [all]);

  // The address holds the search, so a filtered list can be shared or returned to.
  useEffect(() => {
    const p = new URLSearchParams(location.search), c = p.get("cat")?.toLowerCase();
    setQ(p.get("q") ?? "");
    setCat(cats.find(([k]) => k.toLowerCase() === c)?.[0] ?? "all");
  }, [cats]);
  const change = (next: { q?: string; cat?: string }) => {
    const now = { q, cat, ...next }, p = new URLSearchParams(location.search);
    setQ(now.q); setCat(now.cat); setShown(STEP);
    if (now.q.trim()) p.set("q", now.q.trim()); else p.delete("q");
    if (now.cat !== "all") p.set("cat", now.cat); else p.delete("cat");
    history.replaceState(null, "", `${location.pathname}${p.size ? `?${p}` : ""}${location.hash}`);
  };

  const list = all.filter((e) => (cat === "all" || e.cat === cat) && matches(q, e.title, e.guest, e.cat));
  if (sort === "oldest") list.reverse();
  if (sort === "watched") list.sort((a, b) => b.views - a.views);
  const plain = !q.trim() && cat === "all" && sort === "latest";
  const [first, ...rest] = list;
  const grid = plain ? rest : list;
  return (
    <div className="shell pb-20">
      <div className="flex flex-col gap-4 sm:flex-row">
        <SearchBox id="find-episode" label="Search the conversations" placeholder="A guest or a topic, such as retirement" value={q} onChange={(v) => change({ q: v })} />
        <div className="sm:w-60">
          <label htmlFor="sort" className="font-semibold">Order</label>
          <select id="sort" value={sort} onChange={(e) => { setSort(e.target.value as Sort); setShown(STEP); }} className="mt-2 block h-12 w-full rounded-md border border-input bg-white px-3 text-lg outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50">
            {Object.entries(SORTS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>
      </div>
      <div className="mt-6"><FilterRow label="Topics" value={cat} onChange={(c) => change({ cat: c })} options={[{ key: "all", label: "Everything", count: all.length }, ...cats.map(([key, count]) => ({ key, label: key, count }))]} /></div>
      <p role="status" className="num mt-6 text-muted-foreground">{list.length === 1 ? "1 conversation" : `${list.length} conversations`}</p>
      {plain && first && (
        <a href={first.href} className="group mt-4 grid gap-6 overflow-hidden rounded-xl border border-border lg:grid-cols-[7fr_5fr] lg:gap-0">
          <img src={first.thumb} alt="" width={480} height={270} className="aspect-video size-full bg-foreground/10 object-cover" />
          <div className="self-center px-6 pb-7 lg:px-10 lg:py-8">
            <p className="font-semibold text-muted-foreground">The latest one</p>
            <h2 className="mt-2 text-2xl leading-tight font-bold tracking-tight group-hover:text-primary sm:text-3xl">{first.title}</h2>
            <p className="mt-4 text-lg">{first.guest}</p>
            <p className="num text-muted-foreground">{facts(first)}</p>
          </div>
        </a>
      )}
      {list.length === 0 ? (
        <div className="mt-4 rounded-xl bg-muted p-8">
          <h2 className="text-2xl font-bold tracking-tight">No conversation matches that yet</h2>
          <p className="mt-2 text-lg text-muted-foreground">Try one word, such as SIP or gold, or start again.</p>
          <Button onClick={() => change({ q: "", cat: "all" })} className="mt-5 h-12 px-6 text-base font-semibold">Show every conversation</Button>
        </div>
      ) : (
        <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{grid.slice(0, shown).map((e) => <EpisodeCard key={e.id} e={e} />)}</ul>
      )}
      {grid.length > shown && <div className="mt-10"><Button variant="outline" onClick={() => setShown(shown + STEP)} className="num h-12 px-6 text-base font-semibold shadow-none">Show {Math.min(STEP, grid.length - shown)} more</Button></div>}
    </div>
  );
}
