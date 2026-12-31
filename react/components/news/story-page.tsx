import { ArrowRight, ChevronRight } from "lucide-react";
import { ReadingProgress } from "@/components/library/reading-progress";
import { ShareButton } from "@/components/library/share-button";
import { NewsCover } from "@/components/news/cover";
import { NewsFigure } from "@/components/news/figure";
import { StoryCards } from "@/components/news/story-cards";
import { minutes, type Story, type StoryCard } from "@/lib/news";
import { AUDIENCE, newsDay, newsTime, parts } from "@/lib/news-text";

const CRUMB = "inline-flex min-h-11 items-center font-semibold hover:text-primary";
const Text = ({ t }: { t: string }) => parts(t).map((p, i) => (p.href ? <a key={i} href={p.href}>{p.text}</a> : p.bold ? <strong key={i}>{p.text}</strong> : p.text));

function Block({ b, s }: { b: string; s: Story }) {
  const fig = b.match(/^\{figure:(\d+)\}$/);
  if (fig) return <div className="!my-10"><NewsFigure f={s.figures[+fig[1] - 1]} /></div>;
  if (b.startsWith("## ")) return <h2>{b.slice(3)}</h2>;
  if (b.startsWith("- ")) return <ul>{b.split("\n").map((l) => <li key={l}><Text t={l.slice(2)} /></li>)}</ul>;
  return <p><Text t={b} /></p>;
}

/** One story: what happened in three lines, then the explanation, then where every fact came from. */
export function StoryPage({ s, next }: { s: Story; next: StoryCard[] }) {
  return (
    <>
      <section className="bg-linear-to-b from-tint to-background">
        <div className="shell pt-6 pb-10">
          <div className="mx-auto max-w-[760px]">
            <nav aria-label="Where you are" className="flex flex-wrap items-center gap-x-2"><a href="news.html" className={CRUMB}>News</a><ChevronRight aria-hidden className="size-4" /><a href={`news.html?for=${s.audience}`} className={CRUMB}>{AUDIENCE[s.audience]}</a></nav>
            <h1 className="mt-4 text-[clamp(32px,4.6vw,52px)] leading-[1.08] font-bold tracking-[-0.03em] text-balance">{s.title}</h1>
            <p className="mt-4 text-xl text-[#3d3a32]">{s.summary}</p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="num text-base text-[#4d4b45]">This or That news desk<span className="block"><time dateTime={s.published}>{newsDay(s.published)}, {newsTime(s.published)}</time>, {minutes(s)} min read</span>{s.updated && <span className="block">Updated <time dateTime={s.updated}>{newsDay(s.updated)}, {newsTime(s.updated)}</time></span>}</p>
              <ShareButton title={s.title} kind="news" />
            </div>
          </div>
        </div>
      </section>
      <ReadingProgress of="story" />
      <div className="shell pb-16">
        <div data-cover className="mx-auto mb-10 max-w-[960px] overflow-hidden rounded-2xl"><NewsCover c={s.cover} /></div>
        <div className="mx-auto max-w-[760px]">
          {s.correction && <p className="mb-8 border-l-2 border-foreground pl-4"><strong>Correction:</strong> {s.correction}</p>}
          <section aria-labelledby="short" className="rounded-2xl bg-tint p-6 sm:p-7">
            <h2 id="short" className="text-xl font-bold">In short</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-lg leading-snug">{s.points.map((p) => <li key={p}><Text t={p} /></li>)}</ul>
          </section>
          <article id="story" className="reading mt-10 !max-w-none">{s.body.map((b, i) => <Block key={i} b={b} s={s} />)}</article>
          <section className="mt-14 border-t border-border pt-8">
            <h2 className="text-2xl font-bold tracking-tight">Sources</h2>
            <ul className="mt-4 space-y-3">{s.sources.map((x) => <li key={x.url}><a href={x.url} rel="noopener" className="font-semibold text-primary underline underline-offset-4">{x.name}</a><span className="num text-muted-foreground">{x.date ? `, ${newsDay(`${x.date}T00:00:00+05:30`)}` : ""}{x.kind === "official" ? " (official document)" : ""}</span></li>)}</ul>
            <p className="mt-6 text-muted-foreground">We research and draft these stories with the help of AI, and check them against the sources above. If you spot a mistake, <a href="about.html" className="text-primary underline underline-offset-4">tell us</a> and we will correct it here.</p>
          </section>
          {s.next && (
            <a href={s.next.href} className="group mt-10 flex items-center justify-between gap-6 rounded-2xl bg-muted p-6">
              <span><strong className="block text-xl group-hover:text-primary">{s.next.name}</strong><span className="mt-1 block text-muted-foreground">{s.next.what}</span></span><ArrowRight aria-hidden className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
            </a>
          )}
        </div>
      </div>
      {next.length > 0 && (
        <section className="border-t border-border">
          <div className="shell py-14">
            <h2 className="mb-6 text-3xl font-bold tracking-tight">More news</h2>
            <StoryCards items={next} />
            <p className="mt-6"><a href="news.html" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">All news<ArrowRight aria-hidden className="size-4" /></a></p>
          </div>
        </section>
      )}
    </>
  );
}
