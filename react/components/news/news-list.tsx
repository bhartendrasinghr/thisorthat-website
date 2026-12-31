"use client";

import { useEffect, useState } from "react";
import { NewsCover } from "@/components/news/cover";
import { StoryCards } from "@/components/news/story-cards";
import { Button } from "@/components/ui/button";
import type { StoryCard } from "@/lib/news";
import { type Audience, AUDIENCE, newsDay, newsTime } from "@/lib/news-text";
import { cn } from "@/lib/utils";

type Choice = Audience | "all";
const CHOICES: [Choice, string][] = [["all", "All news"], ["investors", "Investors"], ["industry", "Industry"]];
const STEP = 18;

/** The newest story leads with its picture. The rest follow as cards. */
export function NewsList({ all }: { all: StoryCard[] }) {
  const [who, setWho] = useState<Choice>("all"), [show, setShow] = useState(STEP);
  useEffect(() => {
    const read = () => { const f = new URLSearchParams(location.search).get("for"); setWho(f === "investors" || f === "industry" ? f : "all"); };
    read();
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, []);
  const choose = (c: Choice) => { setWho(c); setShow(STEP); history.pushState(null, "", c === "all" ? location.pathname : `${location.pathname}?for=${c}`); };
  const list = all.filter((s) => who === "all" || s.audience === who), [lead, ...rest] = list;
  return (
    <div className="shell pb-20">
      <div role="group" aria-label="Who the news is for" className="flex flex-wrap gap-x-7 border-b border-border">
        {CHOICES.map(([c, label]) => <button key={c} type="button" aria-pressed={who === c} onClick={() => choose(c)} className={cn("-mb-px min-h-12 cursor-pointer border-b-2 text-base font-semibold sm:text-lg", who === c ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground")}>{label}</button>)}
      </div>
      {!lead && <p className="py-12 text-lg">No stories here yet.</p>}
      {lead && (
        <a href={lead.href} className="group mt-8 grid overflow-hidden rounded-2xl bg-tint lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <NewsCover c={lead.cover} className="lg:h-full" />
          <div className="p-6 sm:p-9">
            <p className="num text-[15px] text-[#4d4b45]">{AUDIENCE[lead.audience]}, {newsDay(lead.published)}, {newsTime(lead.published)}</p>
            <h2 className="mt-3 text-[clamp(28px,3vw,40px)] leading-[1.1] font-bold tracking-[-0.025em] text-balance group-hover:text-primary">{lead.title}</h2>
            <p className="mt-4 text-lg text-[#3d3a32]">{lead.summary}</p>
          </div>
        </a>
      )}
      {rest.length > 0 && <div className="mt-14"><h2 className="sr-only">More stories</h2><StoryCards items={rest.slice(0, show)} /></div>}
      {rest.length > show && <div className="mt-10"><Button variant="outline" onClick={() => setShow(show + STEP)} className="h-12 rounded-[10px] px-6 text-base font-semibold shadow-none">Show older news</Button></div>}
    </div>
  );
}
