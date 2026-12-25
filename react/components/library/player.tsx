"use client";

import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/format";
import { cn } from "@/lib/utils";

type Chapter = { t: number; at: string; label: string };
declare global { interface Window { totWatchPlayer?: (f: HTMLIFrameElement) => void } }

/** Nothing loads from YouTube until a tap. A chapter starts the video at its own minute, here on the page. */
export function Player({ id, title, thumb, chapters }: { id: string; title: string; thumb: string; chapters: Chapter[] }) {
  const [at, setAt] = useState<number | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(location.origin), []);
  useEffect(() => { if (at !== null && frame.current) window.totWatchPlayer?.(frame.current); }, [at]);
  const play = (t: number) => {
    if (at === null) track("episode_play", { video_id: id, surface: "episode" });
    setAt(t);
    if (box.current && box.current.getBoundingClientRect().top < 0) box.current.scrollIntoView({ block: "center" });
  };
  const now = at === null ? -1 : chapters.findLastIndex((c) => c.t <= at);
  return (
    <div className={cn("grid gap-6", chapters.length > 0 && "lg:grid-cols-[8fr_4fr]")}>
      <div ref={box} className={cn("relative aspect-video self-start overflow-hidden rounded-xl bg-foreground", chapters.length === 0 && "max-w-[960px]")}>
        {at !== null ? (
          <iframe key={at} ref={frame} src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(origin)}${at ? `&start=${at}` : ""}`} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="size-full" />
        ) : (
          <button type="button" onClick={() => play(0)} aria-label={`Play the conversation: ${title}`} className="group size-full focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-white">
            <img src={thumb} alt="" className="size-full object-cover" />
            <span aria-hidden className="absolute top-1/2 left-1/2 flex h-14 -translate-x-1/2 -translate-y-1/2 items-center gap-3 whitespace-nowrap rounded-[10px] bg-primary px-6 text-lg font-semibold text-white group-hover:bg-[#023a8d]"><Play className="size-5 fill-current" />Play the conversation</span>
          </button>
        )}
      </div>
      {chapters.length > 0 && (
        <div className="relative lg:min-h-0">
          <div className="flex flex-col rounded-xl border border-border bg-background lg:absolute lg:inset-0">
            <h2 className="border-b border-border px-5 py-4 text-xl font-bold">Jump to a part</h2>
            <ol tabIndex={0} aria-label="Parts of the conversation" className="max-h-[420px] overflow-y-auto lg:max-h-none lg:min-h-0 lg:grow">
              {chapters.map((c, i) => (
                <li key={c.t} className="border-b border-border last:border-0">
                  <button type="button" data-ga-chapter={c.t} aria-current={i === now || undefined} onClick={() => play(c.t)} className={cn("num grid min-h-12 w-full grid-cols-[4.5rem_1fr] items-baseline px-5 py-3 text-left hover:bg-muted", i === now && "bg-tint hover:bg-tint")}>
                    <span className="font-semibold text-primary">{c.at}</span><span>{c.label}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
