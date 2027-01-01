import { ArrowRight, ChevronRight, Play } from "lucide-react";
import { ArticleCards } from "@/components/library/article-list";
import { facts, Portrait } from "@/components/library/cards";
import { ReadingProgress } from "@/components/library/reading-progress";
import { ShareButton } from "@/components/library/share-button";
import { NewsFigure } from "@/components/news/figure";
import { type Article, type ArticleCard, FIGURE } from "@/lib/library";
import { day, guestHref } from "@/lib/library-text";
import { topic, topicHref } from "@/lib/topics";

const CRUMB = "inline-flex min-h-11 items-center font-semibold hover:text-primary";

/** One article: the words first, then the conversation it came from, its sources, and what to read next. */
export function ArticlePage({ a, next, tool }: { a: Article; next: ArticleCard[]; tool: { lead?: string; href: string; name: string; what: string } | null }) {
  const t = topic(a.topic), side = a.heads.length > 1;
  return (
    <>
      <section className="bg-linear-to-b from-tint to-background">
        <div className="shell pt-6 pb-10">
          <nav aria-label="Where you are" className="flex flex-wrap items-center gap-x-2"><a href="articles.html" className={CRUMB}>Articles</a><ChevronRight aria-hidden className="size-4" /><a href={topicHref(a.topic)} className={CRUMB}>{t.label}</a></nav>
          <h1 className="mt-4 max-w-[20ch] text-[clamp(38px,5.6vw,68px)] leading-[1.02] font-bold tracking-[-0.035em] text-balance">{a.title}</h1>
          {a.subtitle && <p className="mt-4 max-w-[56ch] text-xl text-[#3d3a32]">{a.subtitle}</p>}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="num text-lg text-[#4d4b45]">By {a.author}<span className="block sm:inline sm:before:mx-3 sm:before:content-['/']">{[a.date && day(a.date), `${a.minutes} min read`].filter(Boolean).join(", ")}</span></p>
            <ShareButton title={a.title} kind="article" />
          </div>
        </div>
      </section>
      <ReadingProgress of="article" />
      <div className={`shell grid gap-10 pb-16 ${side ? "lg:grid-cols-[4fr_8fr] lg:gap-16" : ""}`}>
        {side && (
          <nav aria-label="On this page" className="hidden self-start lg:sticky lg:top-28 lg:block">
            <h2 className="text-lg font-bold">On this page</h2>
            <ol className="mt-3 border-t border-border">{a.heads.map((h) => <li key={h.id} className="border-b border-border"><a href={`#${h.id}`} className="flex min-h-11 items-center py-2 hover:text-primary">{h.text}</a></li>)}</ol>
          </nav>
        )}
        <div className="min-w-0">
          {a.figures.length === 0 ? <article id="article" className="reading" dangerouslySetInnerHTML={{ __html: a.body }} /> : (
            <article id="article">
              {a.body.split(FIGURE).map((part, i) => i % 2 ? <div key={i} className="my-10 max-w-[720px]"><NewsFigure f={a.figures[+part - 1]} /></div> : part.trim() && <div key={i} className="reading" dangerouslySetInnerHTML={{ __html: part }} />)}
            </article>
          )}
          {a.from && (
            <aside aria-labelledby="came-from" className="mt-14 max-w-[720px] overflow-hidden rounded-xl border border-border">
              <a href={a.from.href} className="group grid sm:grid-cols-[5fr_7fr]">
                <span className="relative block"><img src={a.from.thumb} alt="" width={480} height={270} loading="lazy" className="aspect-video size-full bg-foreground/10 object-cover" /><span aria-hidden className="absolute bottom-3 left-3 grid size-11 place-items-center rounded-[10px] bg-primary text-white"><Play className="size-5 fill-current" /></span></span>
                <span className="block p-6">
                  <span id="came-from" className="block font-semibold text-muted-foreground">The conversation this came from</span>
                  <strong className="mt-1 block text-xl leading-snug group-hover:text-primary">{a.from.title}</strong>
                  <span className="num mt-2 block text-[15px] text-muted-foreground">{facts(a.from)}</span>
                </span>
              </a>
              <a href={`https://www.youtube.com/watch?v=${a.from.id}`} target="_blank" rel="noopener" className="group flex min-h-16 items-center justify-between gap-4 border-t border-border px-6 py-3"><strong className="group-hover:text-primary">Watch the full conversation on YouTube</strong><ArrowRight aria-hidden className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" /></a>
              {a.guest && <a href={guestHref(a.guest)} className="group flex min-h-16 items-center gap-4 border-t border-border px-6 py-3"><Portrait name={a.guest} photo={a.photo} className="size-11 text-base" /><span className="grow"><strong className="block group-hover:text-primary">{a.guest}</strong><span className="text-[15px] text-muted-foreground">About the guest</span></span><ArrowRight aria-hidden className="size-5 text-primary transition-transform group-hover:translate-x-1" /></a>}
            </aside>
          )}
          {a.notes && <section className="mt-12 max-w-[66ch]"><h2 className="text-xl font-bold">Sources and working</h2><div className="mt-2 space-y-3 text-muted-foreground [overflow-wrap:anywhere] [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4" dangerouslySetInnerHTML={{ __html: a.notes }} /></section>}
          {tool && (
            <a href={tool.href} className="group mt-12 flex max-w-[720px] items-center justify-between gap-6 rounded-xl bg-muted p-6">
              <span><strong className="block text-xl group-hover:text-primary">{tool.lead ?? "Try it with your numbers"}: {tool.name}</strong><span className="mt-1 block text-muted-foreground">{tool.what}</span></span><ArrowRight aria-hidden className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
            </a>
          )}
        </div>
      </div>
      <section className="border-t border-border">
        <div className="shell py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-2"><h2 className="text-3xl font-bold tracking-tight">Read next</h2><a href="articles.html" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">All articles<ArrowRight aria-hidden className="size-4" /></a></div>
          <ArticleCards items={next} />
        </div>
      </section>
    </>
  );
}
