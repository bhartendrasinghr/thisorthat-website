import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { ArticlePage } from "@/components/library/article-page";
import { EpisodeCard, facts, Portrait } from "@/components/library/cards";
import { Player } from "@/components/library/player";
import { ShareButton } from "@/components/library/share-button";
import { Newsletter } from "@/components/newsletter";
import { StoryPage } from "@/components/news/story-page";
import { TintPage } from "@/components/research";
import { type Article, articleCards, articles, cards, episode, episodeHead, profiles } from "@/lib/library";
import { guestHref } from "@/lib/library-text";
import { shareImage, stories, type Story, storyCard, storyHref } from "@/lib/news";
import { NEWS_DISCLAIMER } from "@/lib/news-text";
import { topic } from "@/lib/topics";

const SITE = "https://thisorthatshow.in";

export const dynamicParams = false;
export const generateStaticParams = () => cards().filter((e) => /^ep-.*\.html$/.test(e.href)).map((e) => e.href).concat(articles().map((a) => a.href), stories().map((s) => storyHref(s.slug))).map((href) => ({ slug: href.replace(/\.html$/, "") }));

const article = (slug: string) => articles().find((a) => a.href === `${slug}.html`);

const story = (slug: string) => stories().find((s) => storyHref(s.slug) === `${slug}.html`);

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params, url = `/${slug}.html`, a = article(slug);
  if (a) {
    const { title, description } = a.search, images = [{ url: a.image, alt: a.title, ...(a.image.startsWith("/article-img/") && { width: 1200, height: 675 }) }];
    return {
      title, description, alternates: { canonical: url }, authors: [{ name: a.author, url: `${SITE}/about.html` }],
      robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
      openGraph: { title: a.title, description, url, siteName: "This or That with Bhartendra", locale: "en_IN", type: "article", publishedTime: a.date, modifiedTime: a.updated, section: topic(a.topic).label, authors: a.author, images },
      twitter: { card: "summary_large_image", title: a.title, description, images },
    };
  }
  const s = story(slug);
  if (s) {
    const { title, description } = s.search, images = shareImage(s.slug);
    return {
      title, description, alternates: { canonical: url, types: { "application/rss+xml": "/news-feed.xml" } },
      robots: { index: true, follow: true, "max-image-preview": "large" },
      openGraph: { title: s.title, description, url, siteName: "This or That with Bhartendra", type: "article", publishedTime: s.published, modifiedTime: s.updated ?? s.published, images },
      twitter: { card: "summary_large_image", title: s.title, description, images },
    };
  }
  const { title, description, image } = episodeHead(slug);
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "This or That with Bhartendra", type: "video.other", images: image },
    twitter: { card: "summary_large_image", title, description, images: image },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params, a = article(slug);
  if (a) return <ArticleRoute a={a} slug={slug} />;
  const s = story(slug);
  if (s) return <StoryRoute s={s} />;
  const e = episode(slug), written = articleCards().filter((x) => x.episode === e.n);
  const guest = e.solo ? null : profiles().find((p) => p.name === e.guest);
  return (
    <TintPage area="conversations" file={`${slug}.html`} disclaimer={`${e.disclaimer || (e.solo ? "The views here are the host's own." : "The guest's views are their own.")} This conversation is for education only. It is not investment advice or a recommendation. For a decision about your own money, speak to a SEBI registered investment adviser.`}>
      <section className="bg-linear-to-b from-tint to-background">
        <div className="shell pt-6 pb-8">
          <a href="episodes.html" className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-primary"><ArrowLeft aria-hidden className="size-5" />Every conversation</a>
          <h1 className="mt-4 max-w-[26ch] text-[clamp(32px,4.6vw,56px)] leading-[1.06] font-bold tracking-[-0.03em]">{e.title}</h1>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="num text-lg">{guest ? <>With <a href={guestHref(e.guest)} className="font-semibold text-primary underline-offset-4 hover:underline">{e.guest}</a></> : e.solo ? "Bhartendra Singh, on his own" : `With ${e.guest}`}<span className="block text-[#4d4b45] sm:inline sm:before:mx-3 sm:before:content-['/']">{facts(e)}</span></p>
            <ShareButton title={e.title} kind="episode" />
          </div>
        </div>
      </section>
      <div className="shell" data-episode={e.n}><Player id={e.id} title={e.title} thumb={e.thumb} chapters={e.chapters} /></div>
      {written.map((w) => (
        <div key={w.slug} className="shell mt-6">
          <a href={w.href} className="group flex flex-wrap items-center justify-between gap-x-10 gap-y-2 rounded-xl bg-tint px-6 py-5">
            <span><span className="block font-semibold">Prefer to read? One idea from this conversation</span><strong className="mt-0.5 block text-2xl leading-tight tracking-tight group-hover:text-primary">{w.title}</strong></span>
            <span className="num flex items-center gap-2 font-semibold text-primary">Read the article, {w.minutes} min<ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" /></span>
          </a>
        </div>
      ))}
      <section className="shell grid gap-12 py-14 lg:grid-cols-[8fr_4fr] lg:gap-16 lg:py-16">
        <div>
          {e.summary && <><h2 className="text-3xl font-bold tracking-tight">What it is about</h2><p className="mt-4 max-w-[62ch] text-lg leading-relaxed">{e.summary}</p></>}
          {e.takeaways.length > 0 && (
            <div className={e.summary ? "mt-12" : ""}>
              <h2 className="text-3xl font-bold tracking-tight">What was said</h2>
              <ul className="mt-5 border-t border-border">{e.takeaways.map((t) => <li key={t} className="max-w-[66ch] border-b border-border py-4 text-lg leading-relaxed">{t}</li>)}</ul>
            </div>
          )}
          {!e.summary && e.takeaways.length === 0 && <><h2 className="text-3xl font-bold tracking-tight">Watch the full conversation</h2><p className="mt-4 max-w-[62ch] text-lg">{written.length > 0 ? `Notes for this episode are not written yet. The article above explains one idea from it, and takes about ${written[0].minutes} minutes to read.` : "Notes for this episode are not written yet. Press play above to watch it."}</p></>}
        </div>
        <aside className="space-y-8">
          {guest && (
            <a href={guestHref(e.guest)} className="group block rounded-xl border border-border p-6">
              <Portrait name={guest.name} photo={guest.photo} className="size-20 text-2xl" />
              <h2 className="mt-4 text-xl font-bold group-hover:text-primary">{guest.name}</h2>
              {guest.role && <p className="mt-1 text-muted-foreground">{guest.role}</p>}
              <p className="mt-4 flex items-center gap-2 font-semibold text-primary">About this guest<ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" /></p>
            </a>
          )}
          {e.disclosure && <div><h2 className="font-bold">Good to know about the guest</h2><p className="mt-1 text-muted-foreground">{e.disclosure}</p></div>}
          {e.tool && (
            <a href={e.tool.href} className="group block rounded-xl bg-muted p-6">
              <h2 className="text-xl font-bold group-hover:text-primary">Try it with your numbers</h2>
              <p className="mt-1 text-muted-foreground">{e.tool.what}</p>
              <p className="mt-4 flex items-center gap-2 font-semibold text-primary">{e.tool.name}<ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" /></p>
            </a>
          )}
          <p><a href={`https://www.youtube.com/watch?v=${e.id}`} rel="noopener" className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">Open it on YouTube</a></p>
        </aside>
      </section>
      <section className="shell pb-16">
        <h2 className="text-3xl font-bold tracking-tight">More conversations</h2>
        <ul className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{e.more.map((x) => <EpisodeCard key={x.id} e={x} />)}</ul>
      </section>
      <Newsletter page={slug} />
    </TintPage>
  );
}

function ArticleRoute({ a, slug }: { a: Article; slug: string }) {
  const rest = articleCards().filter((x) => x.slug !== a.slug), next = [...rest.filter((x) => x.topic === a.topic), ...rest.filter((x) => x.topic !== a.topic)].slice(0, 3);
  const schema = { "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.search.description, datePublished: a.date, dateModified: a.updated, inLanguage: "en-IN", articleSection: topic(a.topic).label, image: a.image.startsWith("/") ? `${SITE}${a.image}` : a.image, author: { "@type": "Person", name: a.author, url: `${SITE}/about.html` }, publisher: { "@type": "Organization", "@id": `${SITE}/#org`, name: "This or That with Bhartendra", url: SITE, logo: { "@type": "ImageObject", url: `${SITE}/logo.png` } }, mainEntityOfPage: `${SITE}/${a.href}`, ...(a.from && { isBasedOn: `${SITE}/${a.from.href}` }) };
  return (
    <TintPage area="learn" file="article-detail.html" trail={[["Articles", "articles.html"], [a.title, a.href]]} disclaimer="This article is for education only. It is the writer's view, not investment advice or a recommendation. Figures are illustrations, not promises. Mutual fund investments are subject to market risk; read all scheme related documents carefully. For a decision about your own money, speak to a SEBI registered investment adviser.">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <ArticlePage a={a} next={next} tool={a.href === "article-write-down-why-you-bought-it.html" ? { lead: "Write yours here", href: "why-i-bought-it.html", name: "Why did I buy this?", what: "One line for each fund and share you own. Nothing you type is sent to us." } : a.from ? episode(a.from.href.replace(/\.html$/, "")).tool : null} />
      <Newsletter page={slug} />
    </TintPage>
  );
}

function StoryRoute({ s }: { s: Story }) {
  const rest = stories().filter((x) => x.slug !== s.slug), next = [...rest.filter((x) => x.audience === s.audience), ...rest.filter((x) => x.audience !== s.audience)].slice(0, 3).map(storyCard), href = storyHref(s.slug);
  const org = { "@type": "Organization", "@id": `${SITE}/#org`, name: "This or That with Bhartendra", url: SITE, logo: { "@type": "ImageObject", url: `${SITE}/logo.png` } };
  const schema = { "@context": "https://schema.org", "@type": "NewsArticle", headline: s.title, description: s.search.description, datePublished: s.published, dateModified: s.updated ?? s.published, author: { "@type": "Organization", name: "This or That news desk", url: `${SITE}/about.html` }, publisher: org, image: `${SITE}${shareImage(s.slug)}`, mainEntityOfPage: `${SITE}/${href}`, citation: s.sources.map((x) => x.url) };
  return (
    <TintPage area="research" file="news.html" trail={[["News", "news.html"], [s.title, href]]} disclaimer={NEWS_DISCLAIMER}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <StoryPage s={s} next={next} />
    </TintPage>
  );
}
