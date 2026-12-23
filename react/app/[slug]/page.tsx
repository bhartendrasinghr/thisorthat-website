import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { EpisodeCard, facts, Portrait } from "@/components/library/cards";
import { Player } from "@/components/library/player";
import { ShareButton } from "@/components/library/share-button";
import { Newsletter } from "@/components/newsletter";
import { TintPage } from "@/components/research";
import { cards, episode, episodeHead, profiles } from "@/lib/library";
import { guestHref } from "@/lib/library-text";

export const dynamicParams = false;
export const generateStaticParams = () => cards().filter((e) => /^ep-.*\.html$/.test(e.href)).map((e) => ({ slug: e.href.replace(/\.html$/, "") }));

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params, { title, description, image } = episodeHead(slug), url = `/${slug}.html`;
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "ThisOrThat with Bhartendra", type: "video.other", images: image },
    twitter: { card: "summary_large_image", title, description, images: image },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params, e = episode(slug);
  const guest = e.solo ? null : profiles().find((p) => p.name === e.guest);
  return (
    <TintPage area="conversations" file={`${slug}.html`} disclaimer={`${e.disclaimer || "The guest's views are their own."} This conversation is for education only. It is not investment advice or a recommendation. For a decision about your own money, speak to a SEBI registered investment adviser.`}>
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
      <div className="shell"><Player id={e.id} title={e.title} thumb={e.thumb} chapters={e.chapters} /></div>
      <section className="shell grid gap-12 py-14 lg:grid-cols-[8fr_4fr] lg:gap-16 lg:py-16">
        <div>
          {e.summary && <><h2 className="text-3xl font-bold tracking-tight">What it is about</h2><p className="mt-4 max-w-[62ch] text-lg leading-relaxed">{e.summary}</p></>}
          {e.takeaways.length > 0 && (
            <div className={e.summary ? "mt-12" : ""}>
              <h2 className="text-3xl font-bold tracking-tight">What was said</h2>
              <ul className="mt-5 border-t border-border">{e.takeaways.map((t) => <li key={t} className="max-w-[66ch] border-b border-border py-4 text-lg leading-relaxed">{t}</li>)}</ul>
            </div>
          )}
          {!e.summary && e.takeaways.length === 0 && <><h2 className="text-3xl font-bold tracking-tight">Watch the full conversation</h2><p className="mt-4 max-w-[62ch] text-lg">There are no written notes for this one yet. Press play above to watch it.</p></>}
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
