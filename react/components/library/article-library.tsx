"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { FilterRow } from "@/components/filter-row";
import { about, ArticleRows } from "@/components/library/article-list";
import { SearchBox } from "@/components/library/search-box";
import { Button } from "@/components/ui/button";
import type { ArticleCard, Coming } from "@/lib/library";
import { matches } from "@/lib/library-text";
import { topic as topicInfo, TOPICS, type TopicKey } from "@/lib/topics";

type Choice = TopicKey | "all";
const PER_TOPIC = 3;

export function ArticleLibrary({ all, coming }: { all: ArticleCard[]; coming: Coming[] }) {
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState<Choice>("all");
  // The number beside a topic is the number of articles a reader can open. Previews add the ones being written.
  const count = useMemo(() => new Map(TOPICS.map((t) => [t.key, all.filter((a) => a.topic === t.key).length + coming.filter((c) => c.topic === t.key).length])), [all, coming]);
  const topics = TOPICS.filter((t) => count.get(t.key));

  // The address holds the choice, so a topic can be linked to, shared and returned to.
  useEffect(() => {
    const read = () => {
      const p = new URLSearchParams(location.search);
      setQ(p.get("q") ?? "");
      setTopic(TOPICS.find((t) => t.key === p.get("topic"))?.key ?? "all");
    };
    read();
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, []);
  const change = (next: { q?: string; topic?: Choice }) => {
    const now = { q, topic, ...next }, p = new URLSearchParams(location.search);
    setQ(now.q); setTopic(now.topic);
    if (now.q.trim()) p.set("q", now.q.trim()); else p.delete("q");
    if (now.topic !== "all") p.set("topic", now.topic); else p.delete("topic");
    // Opening a topic is a step Back can undo. Typing is not.
    history[next.topic ? "pushState" : "replaceState"](null, "", `${location.pathname}${p.size ? `?${p}` : ""}`);
  };
  const open = (key: TopicKey) => { change({ topic: key }); document.getElementById("topics")?.scrollIntoView(); };

  const searching = q.trim() !== "";
  const list = all.filter((a) => (topic === "all" || a.topic === topic) && matches(q, a.title, a.excerpt, a.guest, topicInfo(a.topic).label));
  const [first] = all;
  return (
    <div className="shell pb-20">
      <SearchBox id="find-article" label="Search the articles" placeholder="A worry, a topic or a guest" value={q} onChange={(v) => change({ q: v })} />
      <div id="topics" className="mt-6 scroll-mt-24"><FilterRow label="Topics" value={topic} onChange={(t) => change({ topic: t })} options={[{ key: "all" as Choice, label: "All topics", count: all.length + coming.length }, ...topics.map((t) => ({ key: t.key as Choice, label: t.label, count: count.get(t.key)! }))]} /></div>
      {coming.length > 0 && <p className="num mt-6 max-w-[80ch] rounded-xl bg-[#fff0c2] px-5 py-4"><strong>Preview only.</strong> {all.length} articles are ready to open. The {coming.length} grey lines hold the place of articles still being written, to show how the full set will sit. They never appear on the live site.</p>}
      <p role="status" className={searching || topic !== "all" ? "num mt-8 text-muted-foreground" : "sr-only"}>{list.length === 1 ? "1 article" : `${list.length} articles`}</p>

      {!searching && topic === "all" ? (
        <>
          <a href={first.href} className="group mt-8 grid gap-6 rounded-xl bg-tint p-7 sm:p-10 lg:grid-cols-[7fr_5fr] lg:items-end lg:gap-14 lg:p-12">
            <div>
              <p className="font-semibold">Newest</p>
              <h2 className="mt-3 text-[clamp(32px,4.6vw,56px)] leading-[1.03] font-bold tracking-[-0.03em] text-balance group-hover:text-primary">{first.title}</h2>
            </div>
            <div>
              <p className="text-lg sm:text-xl">{first.excerpt}</p>
              <p className="num mt-3 text-[#4d4b45]">{about(first)}</p>
              <p className="mt-5 flex items-center gap-2 text-lg font-semibold text-primary">Read it<ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" /></p>
            </div>
          </a>
          {topics.map((t) => {
            const own = all.filter((a) => a.topic === t.key && a !== first), wait = coming.filter((c) => c.topic === t.key), n = count.get(t.key)!;
            const shown = own.slice(0, PER_TOPIC);
            if (!shown.length && !wait.length) return null;   // its only article is the newest one, shown above
            return (
              <section key={t.key} aria-labelledby={`topic-${t.key}`} className="mt-16 grid gap-x-14 gap-y-6 lg:grid-cols-[4fr_8fr]">
                <div className="self-start lg:sticky lg:top-28">
                  <h2 id={`topic-${t.key}`} className="text-3xl leading-tight font-bold tracking-tight text-balance">{t.label}</h2>
                  <p className="mt-3 max-w-[44ch] text-lg text-[#4d4b45]">{t.text}</p>
                  {n > shown.length && <button type="button" onClick={() => open(t.key)} className="num mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline">{n === 1 ? "Open this topic" : `See all ${n}`}<ArrowRight aria-hidden className="size-4" /></button>}
                </div>
                <div>{shown.length > 0 && <ArticleRows items={shown} />}<Waiting items={wait.slice(0, PER_TOPIC - shown.length)} top={shown.length === 0} /></div>
              </section>
            );
          })}
        </>
      ) : (
        <>
          {topic !== "all" && <div className="mt-3 mb-8"><h2 className="text-3xl font-bold tracking-tight sm:text-[42px]">{topicInfo(topic).label}</h2><p className="mt-2 max-w-[58ch] text-lg text-[#4d4b45]">{topicInfo(topic).text}</p></div>}
          {list.length > 0 ? <ArticleRows items={list} className="mt-4" /> : (searching || topic === "all" || !count.get(topic)) && (
            <div className="mt-4 rounded-xl bg-muted p-8">
              <h2 className="text-2xl font-bold tracking-tight">No article matches that yet</h2>
              <p className="mt-2 text-lg text-muted-foreground">Try one word, such as retirement or gold. The <a href={`episodes.html${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`} className="font-semibold text-primary underline underline-offset-4">conversations</a> may cover it too.</p>
              <Button onClick={() => change({ q: "", topic: "all" })} className="mt-5 h-12 px-6 text-base font-semibold">Show every article</Button>
            </div>
          )}
          {!searching && <Waiting items={coming.filter((c) => c.topic === topic)} top={list.length === 0} />}
        </>
      )}
    </div>
  );
}

/** Preview only: a line for each article still being written. */
function Waiting({ items, top }: { items: Coming[]; top: boolean }) {
  if (!items.length) return null;
  return <ul className={top ? "border-t border-border" : ""}>{items.map((c) => <li key={c.n} className="num border-b border-border py-6 text-muted-foreground"><span className="block text-[22px] leading-tight font-semibold sm:text-[26px]">Being written</span><span className="mt-2 block text-[15px]">{c.guest}, episode {c.n}</span></li>)}</ul>;
}
