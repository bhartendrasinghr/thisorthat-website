"use client";

import { useState } from "react";
import { FilterRow } from "@/components/filter-row";
import type { Show } from "@/lib/site";

const TOPICS = [
  { key: "all", label: "Latest", cats: [] },
  { key: "invest", label: "Investing", cats: ["Investing", "Wealth"] },
  { key: "funds", label: "SIPs and funds", cats: ["SIP", "Mutual Fund"] },
  { key: "safe", label: "Retirement and safety", cats: ["Retirement", "Insurance", "Tax", "Health"] },
  { key: "markets", label: "Markets", cats: ["Markets", "Global", "Commodities", "Alternates", "Crypto"] },
  { key: "mind", label: "Behaviour", cats: ["Behaviour"] },
];

export function Talks({ talks }: { talks: Show[] }) {
  const [topic, setTopic] = useState("all");
  const cats = TOPICS.find((t) => t.key === topic)!.cats;
  const list = (cats.length ? talks.filter((e) => cats.includes(e.cat)) : talks).slice(0, 4);
  return (
    <>
      <FilterRow label="Topics" value={topic} onChange={setTopic} options={TOPICS.map(({ key, label }) => ({ key, label }))} />
      <ul className="mt-6 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((e) => (
          <li key={e.id}>
            <a href={e.href} className="group block">
              <img src={e.thumb} alt="" width={480} height={270} loading="lazy" className="aspect-video w-full rounded-xl bg-foreground/10 object-cover" />
              <h3 className="mt-3 text-lg leading-snug font-bold group-hover:text-primary">{e.title}</h3>
              <p className="num mt-1 text-[15px] text-[#4d4b45]">{e.guest}, episode {e.n}</p>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
