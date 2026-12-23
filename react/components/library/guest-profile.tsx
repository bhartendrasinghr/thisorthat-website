"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { ArticleRows } from "@/components/library/article-list";
import { EpisodeCard, Portrait } from "@/components/library/cards";
import { ShareButton } from "@/components/library/share-button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ArticleCard, Card, Profile } from "@/lib/library";
import { guestHref, pageTitle, setCanonical } from "@/lib/library-text";

const BACK = "inline-flex min-h-11 items-center gap-2 font-semibold hover:text-primary";
const H1 = "text-[clamp(36px,5vw,60px)] leading-[1.04] font-bold tracking-[-0.03em]";

/** One address serves every guest, so who to show is read from it in the browser. */
export function GuestProfile(props: { guests: Profile[]; episodes: Card[]; articles: ArticleCard[] }) {
  const [g, setG] = useState<Profile | null | "wait">("wait"), { guests } = props;
  useEffect(() => {
    const p = new URLSearchParams(location.search), name = p.get("g")?.trim().toLowerCase(), slug = p.get("slug")?.trim().toLowerCase();
    const who = name || slug ? guests.find((x) => (name && x.name.toLowerCase() === name) || (slug && x.slug === slug)) ?? null : guests[0];
    setG(who);
    if (who) setCanonical(guestHref(who.name));
  }, [guests]);
  return <><title>{pageTitle(g === "wait" ? "Guest" : g ? g.name : "Guest not found")}</title><Body g={g} {...props} /></>;
}

function Body({ g, guests, episodes, articles }: { g: Profile | null | "wait"; guests: Profile[]; episodes: Card[]; articles: ArticleCard[] }) {
  if (g === "wait") return <div aria-busy="true" className="bg-linear-to-b from-tint to-background"><div className="shell pt-6 pb-20"><a href="guests.html" className={BACK}><ArrowLeft aria-hidden className="size-5" />All guests</a><h1 className="sr-only">Guest</h1><Skeleton className="mt-6 h-[420px] w-full rounded-xl" /></div></div>;
  if (!g) return (
    <div className="bg-linear-to-b from-tint to-background"><div className="shell pt-6 pb-24"><a href="guests.html" className={BACK}><ArrowLeft aria-hidden className="size-5" />All guests</a><h1 className={`mt-6 ${H1}`}>We could not find that guest</h1><p className="mt-4 text-lg">The link may be old, or the name may be spelt differently. <a href="guests.html" className="font-semibold text-primary underline underline-offset-4">See everyone who has been on the show</a>.</p></div></div>
  );
  const own = episodes.filter((e) => !e.solo && e.guest === g.name), said = own.find((e) => e.id === g.quoteVideo), written = articles.filter((a) => a.guest === g.name);
  const at = guests.indexOf(g), others = [...guests.filter((x) => x !== g && x.category && x.category === g.category), ...guests.slice(at + 1), ...guests.slice(0, at)].filter((x, i, a) => !x.soon && x !== g && a.indexOf(x) === i).slice(0, 4);
  const links = ([["LinkedIn", g.linkedin], ["X", g.twitter], ["Website", g.website]] as const).filter(([, u]) => /^https?:/.test(u));
  return (
    <>
      <section className="bg-linear-to-b from-tint to-background">
        <div className="shell pt-6 pb-12">
          <a href="guests.html" className={BACK}><ArrowLeft aria-hidden className="size-5" />All guests</a>
          <div className="mt-5 flex flex-col gap-7 sm:flex-row sm:items-center">
            <Portrait name={g.name} photo={g.photo} className="size-36 bg-white text-5xl sm:size-44" />
            <div>
              <h1 className={H1}>{g.name}</h1>
              {g.role && <p className="mt-3 max-w-[48ch] text-lg text-[#3d3a32] sm:text-xl">{g.role}</p>}
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
                {links.map(([l, u]) => <a key={l} href={u} rel="noopener" className="flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">{l}</a>)}
                <ShareButton title={g.name} kind="guest" />
              </div>
            </div>
          </div>
        </div>
      </section>
      {(g.quote || g.bio) && (
        <section className={`shell grid gap-12 pb-16 lg:gap-16 ${g.quote && g.bio ? "lg:grid-cols-[6fr_6fr]" : ""}`}>
          {g.quote && (
            <figure className="self-start">
              <blockquote className="max-w-[26ch] text-3xl leading-tight font-bold tracking-tight sm:text-4xl">“{g.quote}”</blockquote>
              {said && <figcaption className="num mt-4 text-muted-foreground">Said in <a href={said.href} className="font-semibold text-primary underline underline-offset-4">episode {said.n}</a></figcaption>}
            </figure>
          )}
          {g.bio && <div className="reading" dangerouslySetInnerHTML={{ __html: g.bio }} />}
        </section>
      )}
      <section className="border-t border-border bg-muted">
        <div className="shell py-16">
          <h2 className="text-3xl font-bold tracking-tight">{own.length ? `On the show with ${g.name}` : "Their conversation is on its way"}</h2>
          {own.length ? <ul className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{own.map((e) => <EpisodeCard key={e.id} e={e} />)}</ul> : <p className="mt-3 text-lg text-muted-foreground">It will appear here as soon as it is out.</p>}
        </div>
      </section>
      {written.length > 0 && <section className="shell pt-16"><h2 className="mb-6 text-3xl font-bold tracking-tight">{written.length === 1 ? "The article from this conversation" : "Articles from these conversations"}</h2><ArticleRows items={written} /></section>}
      <section className="shell py-16">
        <h2 className="text-3xl font-bold tracking-tight">Other guests</h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((o) => <li key={o.name}><a href={guestHref(o.name)} className="group flex items-center gap-4 lg:block"><Portrait name={o.name} photo={o.photo} className="size-20 text-2xl" /><div className="lg:mt-3"><h3 className="text-lg font-bold group-hover:text-primary">{o.name}</h3>{o.role && <p className="text-[15px] text-muted-foreground">{o.role}</p>}</div></a></li>)}
        </ul>
      </section>
    </>
  );
}
