"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ArticleList } from "@/components/library/article-list";
import { ShareButton } from "@/components/library/share-button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Article } from "@/lib/library";
import { articleHref, day, pageTitle, setCanonical } from "@/lib/library-text";

const BACK = "inline-flex min-h-11 items-center gap-2 font-semibold hover:text-primary";
const H1 = "max-w-[22ch] text-[clamp(36px,5.4vw,64px)] leading-[1.03] font-bold tracking-[-0.035em]";

/** How far down the article the reader is. Decorative: the scrollbar says the same. */
function Progress({ of }: { of: React.RefObject<HTMLElement | null> }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const draw = () => { raf = 0; const r = of.current?.getBoundingClientRect(); if (r && bar.current) bar.current.style.transform = `scaleX(${Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height))})`; };
    const queue = () => { raf ||= requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", queue); removeEventListener("resize", queue); };
  }, [of]);
  return <div aria-hidden className="fixed inset-x-0 top-0 z-[70] h-1"><div ref={bar} className="h-full origin-left scale-x-0 bg-primary" /></div>;
}

export function ArticleReader({ items }: { items: Article[] }) {
  const [a, setA] = useState<Article | null | "wait">("wait");
  useEffect(() => {
    const slug = new URLSearchParams(location.search).get("slug")?.trim();
    const it = slug ? items.find((x) => x.slug === slug) ?? null : items[0];
    setA(it);
    if (it) setCanonical(articleHref(it.slug));
    if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
  }, [items]);
  return <><title>{pageTitle(a === "wait" ? "Article" : a ? a.title : "Article not found")}</title><Body a={a} items={items} /></>;
}

function Body({ a, items }: { a: Article | null | "wait"; items: Article[] }) {
  const text = useRef<HTMLElement>(null);
  const back = <a href="articles.html" className={BACK}><ArrowLeft aria-hidden className="size-5" />All writing</a>;
  if (a === "wait") return <div aria-busy="true" className="bg-linear-to-b from-tint to-background"><div className="shell pt-6 pb-20">{back}<h1 className="sr-only">Article</h1><Skeleton className="mt-6 h-[560px] w-full rounded-xl" /></div></div>;
  const others = items.filter((x) => x !== a).slice(0, 3);
  return (
    <>
      <section className="bg-linear-to-b from-tint to-background">
        <div className="shell pt-6 pb-12">
          {back}
          <h1 className={`mt-5 ${H1}`}>{a ? a.title : "We could not find that article"}</h1>
          {!a && <p className="mt-4 text-lg">The link may be old. These are all still here.</p>}
          {a?.subtitle && <p className="mt-4 max-w-[56ch] text-xl text-[#3d3a32]">{a.subtitle}</p>}
          {a && <div className="mt-6 flex flex-wrap items-center justify-between gap-4"><p className="num text-lg text-[#4d4b45]">{[a.author, a.date && day(a.date), `${a.minutes} min read`].filter(Boolean).join(", ")}</p><ShareButton title={a.title} kind="article" /></div>}
        </div>
      </section>
      {a && (
        <>
          <Progress of={text} />
          <div className={`shell grid gap-10 pb-20 ${a.heads.length > 1 ? "lg:grid-cols-[4fr_8fr] lg:gap-16" : ""}`}>
            {a.heads.length > 1 && (
              <nav aria-label="On this page" className="self-start lg:sticky lg:top-28">
                <h2 className="text-lg font-bold">On this page</h2>
                <ol className="mt-3 border-t border-border">{a.heads.map((h) => <li key={h.id} className="border-b border-border"><a href={`#${h.id}`} className="flex min-h-11 items-center py-2 hover:text-primary">{h.text}</a></li>)}</ol>
              </nav>
            )}
            <article ref={text} className="reading" dangerouslySetInnerHTML={{ __html: a.body }} />
          </div>
        </>
      )}
      <section className="shell pb-20"><h2 className="mb-6 text-3xl font-bold tracking-tight">{a ? "Read next" : "All writing"}</h2><ArticleList items={others} under /></section>
    </>
  );
}
