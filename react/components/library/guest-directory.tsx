"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { FilterRow } from "@/components/filter-row";
import { Portrait } from "@/components/library/cards";
import { SearchBox } from "@/components/library/search-box";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/lib/library";
import { guestHref, matches } from "@/lib/library-text";

export type Listed = Omit<Profile, "bio" | "excerpt"> & { saidIn: number | null };
const talks = (g: Listed) => (g.soon ? "Coming soon" : g.count === 1 ? "1 conversation" : `${g.count} conversations`);

export function GuestDirectory({ guests }: { guests: Listed[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const cats = useMemo(() => {
    const n = new Map<string, number>();
    for (const g of guests) if (g.category) n.set(g.category, (n.get(g.category) ?? 0) + 1);
    return [...n].sort((a, b) => b[1] - a[1]);
  }, [guests]);
  useEffect(() => {
    const read = () => { let h = ""; try { h = decodeURIComponent(location.hash.slice(1)).toLowerCase(); } catch { /* a broken link shows everyone */ } setCat(cats.find(([c]) => c.toLowerCase() === h)?.[0] ?? "all"); };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, [cats]);
  const pick = (c: string) => { setCat(c); history.replaceState(null, "", location.pathname + location.search + (c === "all" ? "" : `#${encodeURIComponent(c)}`)); };

  const plain = !q.trim() && cat === "all";
  // Only a quote we can point to in an episode is given this much room.
  const top = plain ? guests.filter((g) => g.quote && g.saidIn && (g.featured || g.count >= 4)).slice(0, 3) : [];
  const list = guests.filter((g) => !top.includes(g) && (cat === "all" || g.category === cat) && matches(q, g.name, g.role, g.quote, g.category));
  return (
    <div className="shell pb-20">
      <div className="max-w-[720px]"><SearchBox id="find-guest" label="Search the guests" placeholder="A name, a role or a word they used" value={q} onChange={setQ} /></div>
      <div className="mt-6"><FilterRow label="What they do" value={cat} onChange={pick} options={[{ key: "all", label: "Everyone", count: guests.length }, ...cats.map(([key, count]) => ({ key, label: key, count }))]} /></div>
      {top.length > 0 && (
        <ul className="mt-8 grid gap-6 lg:grid-cols-3">
          {top.map((g) => (
            <li key={g.name}>
              <a href={guestHref(g.name)} className="group flex h-full flex-col rounded-xl bg-tint p-7">
                <p className="text-2xl leading-snug font-bold tracking-tight">“{g.quote}”</p>
                {g.saidIn && <p className="num mt-3 text-[15px] text-[#4d4b45]">Said in episode {g.saidIn}</p>}
                <div className="mt-auto flex items-center gap-4 pt-8">
                  <Portrait name={g.name} photo={g.photo} className="size-14 bg-white text-lg" />
                  <div><h2 className="text-lg font-bold group-hover:text-primary">{g.name}</h2><p className="num text-[15px] text-[#4d4b45]">{talks(g)}</p></div>
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}
      <p role="status" className="num mt-8 text-muted-foreground">{plain ? `${guests.length} guests` : list.length === 1 ? "1 guest" : `${list.length} guests`}</p>
      {list.length === 0 ? (
        <div className="mt-4 rounded-xl bg-muted p-8">
          <h2 className="text-2xl font-bold tracking-tight">No guest matches that</h2>
          <Button onClick={() => { setQ(""); pick("all"); }} className="mt-5 h-12 px-6 text-base font-semibold">Show everyone</Button>
        </div>
      ) : (
        <ul className="mt-3 border-t border-border">
          {list.map((g) => (
            <li key={g.name} className="border-b border-border">
              <a href={guestHref(g.name)} className="group grid grid-cols-[4rem_1fr_auto] items-start gap-x-5 gap-y-3 py-5 lg:grid-cols-[4rem_5fr_7fr_auto] lg:gap-x-8">
                <Portrait name={g.name} photo={g.photo} className="size-16 text-xl" />
                <div><h3 className="text-xl font-bold group-hover:text-primary">{g.name}</h3>{g.role && <p className="mt-0.5 text-muted-foreground">{g.role}</p>}<p className="num mt-0.5 text-[15px] text-muted-foreground">{talks(g)}</p></div>
                <div className="col-span-2 col-start-2 row-start-2 lg:col-span-1 lg:col-start-3 lg:row-start-1">
                  {g.quote && <p className="max-w-[56ch] text-lg leading-snug">“{g.quote}”</p>}
                  {g.saidIn && <p className="num mt-1 text-[15px] text-muted-foreground">Said in episode {g.saidIn}</p>}
                </div>
                <ArrowRight aria-hidden className="mt-1 size-5 text-primary transition-transform group-hover:translate-x-1" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
