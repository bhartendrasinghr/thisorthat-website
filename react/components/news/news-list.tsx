"use client";

import { type ReactNode, useEffect, useState } from "react";
import { StoryRows } from "@/components/news/story-rows";
import { Button } from "@/components/ui/button";
import type { StoryCard } from "@/lib/news";
import { type Audience, AUDIENCE, newsDay, newsTime } from "@/lib/news-text";
import { cn } from "@/lib/utils";

type Choice = Audience | "all";
const CHOICES: [Choice, string][] = [["all", "All news"], ["investors", "Investors"], ["industry", "Industry"]];
const STEP = 20;

/** The newest story leads with its picture. The rest follow, day by day. */
export function NewsList({ all, pictures }: { all: StoryCard[]; /** The lead picture for each reader, drawn on the server. */ pictures: Record<string, ReactNode> }) {
  const [who, setWho] = useState<Choice>("all"), [show, setShow] = useState(STEP);
  useEffect(() => {
    const read = () => { const f = new URLSearchParams(location.search).get("for"); setWho(f === "investors" || f === "industry" ? f : "all"); };
    read();
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, []);
  const choose = (c: Choice) => { setWho(c); setShow(STEP); history.pushState(null, "", c === "all" ? location.pathname : `${location.pathname}?for=${c}`); };
  const list = all.filter((s) => who === "all" || s.audience === who), [lead, ...rest] = list;
  const days = new Map<string, StoryCard[]>();
  for (const s of rest.slice(0, show)) days.set(newsDay(s.published), [...(days.get(newsDay(s.published)) ?? []), s]);
  return (
    <div className="shell pb-20">
      <div role="group" aria-label="Who the news is for" className="flex flex-wrap gap-x-7 border-b border-border">
        {CHOICES.map(([c, label]) => <button key={c} type="button" aria-pressed={who === c} onClick={() => choose(c)} className={cn("-mb-px min-h-12 cursor-pointer border-b-2 text-base font-semibold sm:text-lg", who === c ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground")}>{label}</button>)}
      </div>
      {!lead && <p className="py-12 text-lg">No stories here yet.</p>}
      {lead && (
        <a href={lead.href} className="group mt-8 grid gap-8 rounded-2xl bg-tint p-6 sm:p-9 lg:grid-cols-2 lg:items-center lg:gap-12">
          <div>
            <h2 className="text-[clamp(28px,3.4vw,42px)] leading-[1.1] font-bold tracking-[-0.025em] text-balance group-hover:text-primary">{lead.title}</h2>
            <p className="mt-4 text-lg text-[#3d3a32]">{lead.summary}</p>
            <p className="num mt-4 text-[15px] text-[#4d4b45]">{AUDIENCE[lead.audience]}, {newsDay(lead.published)}, {newsTime(lead.published)}</p>
          </div>
          {pictures[lead.slug] && <div className="rounded-xl bg-background p-5 sm:p-7">{pictures[lead.slug]}</div>}
        </a>
      )}
      {[...days].map(([d, items]) => (
        <section key={d} className="mt-12 grid gap-x-12 gap-y-4 lg:grid-cols-[200px_minmax(0,1fr)]">
          <h2 className="num text-xl font-bold lg:pt-6">{d}</h2>
          <StoryRows items={items} />
        </section>
      ))}
      {rest.length > show && <div className="mt-10"><Button variant="outline" onClick={() => setShow(show + STEP)} className="h-12 rounded-[10px] px-6 text-base font-semibold shadow-none">Show older news</Button></div>}
    </div>
  );
}
