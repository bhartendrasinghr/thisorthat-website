import { ArrowDown, ArrowRight, Play } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { PricePanel } from "@/components/home/price-panel";
import { QuickSip } from "@/components/home/quick-sip";
import { HomeFundSearch, SiteSearch } from "@/components/home/search";
import { Talks } from "@/components/home/talks";
import { Worry } from "@/components/home/worry";
import { calcMetadata, TOOLS } from "@/components/calc/page";
import { NextDates } from "@/components/money-dates";
import { ArticleCards } from "@/components/library/article-list";
import { SitePage } from "@/components/site-page";
import { Button } from "@/components/ui/button";
import { inr } from "@/lib/format";
import { articleCards, cards } from "@/lib/library";
import { day } from "@/lib/library-text";
import type { MoneyDates } from "@/lib/money-dates";
import { shows, siteData } from "@/lib/site";
import { topic } from "@/lib/topics";

const base = calcMetadata("", "This or That with Bhartendra: straight answers about your money", "Deep conversations with the people who run India’s money, a lookup for every mutual fund, research and honest calculators. Investor education, never advice.");
export const metadata = base;

type Compass = { asof: string; categories: { key: string; name: string; pb: number; pb_median: number; history_from: string; series: { d: string; pb: number }[] }[] };
const TOOL_GROUPS: [string, (keyof typeof TOOLS)[]][] = [
  ["Grow", ["calc-sip.html", "calc-sip-reality.html", "calc-crore-ladder.html"]],
  ["Retire", ["calc-retirement.html", "calc-buckets.html", "calc-swp.html"]],
  ["Home", ["calc-rentbuy.html", "calc-prepay.html", "calc-dreamhome.html"]],
  ["Plan", ["calc-goal.html", "calc-plan.html", "calc-lifestyle.html"]],
];
const area = (tint: string) => ({ "--tint": tint }) as CSSProperties;

function Heading({ title, text, link }: { title: string; text: string; link?: [string, string] }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
      <div><h2 className="max-w-[24ch] text-3xl leading-[1.08] font-bold tracking-[-0.025em] sm:text-[42px]">{title}</h2><p className="mt-3 max-w-[58ch] text-lg text-[#4d4b45]">{text}</p></div>
      {link && <a href={link[0]} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">{link[1]}<ArrowRight aria-hidden className="size-4" /></a>}
    </div>
  );
}
function Rows({ rows }: { rows: [string, string, string, ReactNode?][] }) {
  return (
    <ul className="border-t border-foreground/20">
      {rows.map(([href, title, text, when]) => (
        <li key={href} className="border-b border-foreground/20">
          <a href={href} className="group grid min-h-20 grid-cols-[1fr_auto] items-center gap-x-6 py-4 hover:text-primary">
            <span><strong className="block text-xl leading-snug">{title}</strong><span className="text-[#4d4b45]">{text}</span>{when && <span className="num block text-[15px] text-[#4d4b45]">{when}</span>}</span>
            <ArrowRight aria-hidden className="size-5 text-primary transition-transform group-hover:translate-x-1" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function Page() {
  const { episodes, guests } = shows();
  const compass = siteData<Compass>("category-compass.json");
  const funds = siteData<{ funds: unknown[]; houses: unknown[] }>("fund-index.json");
  const market = siteData<{ edition: string }>("content/market-pulse.json"), industry = siteData<{ month: string }>("mf-pulse-data.json");
  // Every third week is enough for a chart this size, and always the last one.
  const prices = ["large", "mid", "small", "flexi"].map((k) => compass.categories.find((c) => c.key === k)!).map((c) => ({
    key: c.key, name: c.name, pb: c.pb, usual: c.pb_median, since: c.history_from,
    points: c.series.filter((_, i) => (c.series.length - 1 - i) % 3 === 0).map((p) => [p.d, p.pb] as [string, number]),
  }));
  const written = articleCards();
  const latest = cards()[0];
  return (
    <SitePage file="index.html" disclaimer="This or That with Bhartendra is a podcast and website. It is not registered with SEBI as an investment adviser or a research analyst. Everything here is for education and is not a recommendation to buy or sell anything. Mutual fund investments are subject to market risks; read all scheme related documents carefully. Before you act, speak to a SEBI registered investment adviser.">
      <section className="bg-linear-to-b from-tint to-background">
        <div className="shell grid gap-10 pt-10 pb-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-16 lg:pt-12 lg:pb-20">
          <div className="min-w-0">
            <h1 className="max-w-[12ch] text-[clamp(40px,5vw,68px)] leading-[0.98] font-bold tracking-[-0.04em]">Straight answers about your money</h1>
            <p className="mt-4 mb-6 max-w-[48ch] text-lg text-[#3d3a32]">A podcast with people who manage money for a living, plus the fund data and calculators to check things yourself.</p>
            <SiteSearch talks={[...episodes.map((e) => ({ group: "Conversations" as const, title: e.title, note: e.guest, href: e.href, words: e.cat })), ...written.map((a) => ({ group: "Articles" as const, title: a.title, note: a.guest && `From the conversation with ${a.guest}`, href: a.href, words: topic(a.topic).label }))]} />
            <div className="mt-4 grid max-w-[544px] grid-cols-[112px_minmax(0,1fr)] gap-x-4 gap-y-3 rounded-xl border border-border bg-background p-4 sm:grid-cols-[180px_minmax(0,1fr)]">
              <a href={latest.href} tabIndex={-1} aria-hidden="true" className="self-start pt-1 sm:row-span-2"><img src={latest.thumb} alt="" width={480} height={270} className="aspect-video w-full rounded-lg bg-foreground/10 object-cover" /></a>
              <div>
                <p className="num text-[14px] text-muted-foreground">{["Latest episode", latest.date && day(latest.date), latest.minutes && `${latest.minutes} min`].filter(Boolean).join(" · ")}</p>
                <h2 className="mt-1 text-lg leading-snug font-bold sm:text-xl"><a href={latest.href} className="hover:text-primary">{latest.title}</a></h2>
                {!latest.solo && <p className="mt-0.5">with {latest.guest}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 max-sm:col-span-2 sm:col-start-2">
                <Button asChild className="h-12 rounded-[10px] px-5 text-base font-semibold"><a href={latest.href} data-ga-event="latest_episode_click" data-ga-surface="home"><Play aria-hidden className="size-4 fill-current" />Watch the episode</a></Button>
                <a href="https://www.youtube.com/@ThisOrThatPodcastIndia?sub_confirmation=1" rel="noopener" className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">Subscribe on YouTube</a>
              </div>
            </div>
            <a href="#ask" className="group mt-4 flex max-w-[544px] flex-wrap items-center justify-between gap-x-4 rounded-[10px] bg-[#fff0c2] px-5 py-4"><span><strong className="block text-xl tracking-tight group-hover:text-primary">What’s your money worry?</strong>Hear what our guests said about it</span><ArrowDown aria-hidden className="size-5 text-primary transition-transform group-hover:translate-y-0.5" /></a>
          </div>
          <PricePanel asof={compass.asof} categories={prices} />
        </div>
      </section>

      <section className="shell pt-16 lg:pt-20">
        <Heading title="Coming up for your money" text="Tax deadlines, rate decisions and rule changes. Pick what applies to you." link={["money-dates.html", "See all dates"]} />
        <NextDates data={siteData<MoneyDates>("content/money-dates.json")} />
      </section>

      <Worry />

      <section id="funds" className="shell grid scroll-mt-24 gap-10 py-16 lg:grid-cols-[7fr_5fr] lg:items-end lg:gap-16">
        <div className="min-w-0">
          <Heading title="Look up any mutual fund" text="Its returns, its worst year and its deepest fall, from AMFI's own data." />
          <HomeFundSearch />
          <p className="num mt-4 text-[15px] text-muted-foreground">{inr(funds.funds.length)} open ended funds from {funds.houses.length} fund houses. Prices are held back three months.</p>
        </div>
        <Rows rows={[["category-compass.html", "How expensive is each category?", "See how its price compares with its own past"], ["understanding-mutual-funds.html", "All 42 categories, explained", "The rule each one must follow"], ["multicap-vs-flexicap.html", "Multi cap or flexi cap?", "How the two differ, and what they own"]]} />
      </section>

      <section id="tools" className="scroll-mt-20 border-t border-border bg-muted">
        <div className="shell py-16 lg:py-20">
          <Heading title="Calculators" text="Nothing you type leaves your browser." link={["calculators.html", "See all tools"]} />
          <QuickSip />
          <div className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {TOOL_GROUPS.map(([name, list]) => (
              <div key={name}><h3 className="border-b border-foreground/20 pb-3 text-xl font-bold">{name}</h3>
                <ul className="pt-1.5">{list.map((href) => <li key={href}><a href={href} className="flex min-h-11 items-center text-lg underline-offset-4 hover:text-primary hover:underline">{TOOLS[href][0]}</a></li>)}</ul></div>
            ))}
          </div>
        </div>
      </section>

      <section id="research" className="scroll-mt-20 bg-tint" style={area("#e2f3e9")}>
        <div className="shell grid gap-x-16 py-16 lg:grid-cols-[5fr_7fr] lg:py-20">
          <Heading title="Research you can check" text="Every number shows its source and its date." />
          <Rows rows={[["market-pulse.html", "Market Pulse", "What oil, the rupee and interest rates did to your money", market.edition], ["mf-pulse.html", "Mutual Fund Industry Pulse", "Where India's fund money went this month", industry.month], ["ipo-checker.html", "How did your IPO do?", "Look up a main-board IPO since 2016"]]} />
        </div>
      </section>

      <section id="conversations" className="scroll-mt-20 bg-tint" style={area("#fff0c2")}>
        <div className="shell py-16 lg:py-20">
          <Heading title="Conversations with the people who run India's money" text={`${inr(episodes.length)} conversations with ${inr(guests.length)} guests, asking the questions you would ask.`} link={["episodes.html", "See all conversations"]} />
          <Talks talks={episodes} />
          <p className="mt-10 flex flex-wrap items-center gap-x-6 border-t border-foreground/20 pt-4">
            {[...guests].sort((a, b) => b.eps - a.eps).slice(0, 5).map((g) => <a key={g.name} href={`guest-detail.html?g=${encodeURIComponent(g.name)}`} className="flex min-h-11 items-center underline-offset-4 hover:underline">{g.name}</a>)}
            <a href="guests.html" className="flex min-h-11 items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">All guests<ArrowRight aria-hidden className="size-4" /></a>
          </p>
        </div>
      </section>

      <section id="articles" className="shell scroll-mt-20 py-16 lg:py-20">
        <Heading title="Articles" text="Each one explains one idea from an episode. About five minutes to read." link={["articles.html", "See all articles"]} />
        <ArticleCards items={written.slice(0, 3)} />
      </section>

      <section id="learn" className="scroll-mt-20 bg-tint" style={area("#fdeae3")}>
        <div className="shell grid gap-x-16 py-16 lg:grid-cols-[5fr_7fr] lg:py-20">
          <Heading title="New to investing? Start here." text="Four short guides in plain language." />
          <Rows rows={[["asset-classes.html", "Where you can put your money", "Equity, fixed income, gold, property and more"], ["wealth-levers.html", "How money grows", "Change how much you save, for how long and at what return"], ["ways-to-invest-in-equity.html", "Ways to invest in equity", "From a single share to PMS and AIFs"], ["understanding-mutual-funds.html", "Understanding your mutual funds", "All 42 SEBI categories, family by family"]]} />
        </div>
      </section>

      <section className="shell py-16 lg:py-20">
        <div className="flex flex-wrap items-center justify-between gap-8 rounded-xl bg-marigold p-8 sm:p-12">
          <div><h2 className="text-3xl font-bold tracking-[-0.025em] sm:text-[42px]">Hear the next conversation</h2><p className="mt-2 text-lg">Subscribe on YouTube and it will show up in your feed.</p></div>
          <Button asChild className="h-13 bg-foreground px-6 text-lg font-semibold hover:bg-foreground/85"><a href="https://www.youtube.com/@ThisOrThatPodcastIndia?sub_confirmation=1" rel="noopener">Subscribe on YouTube</a></Button>
        </div>
      </section>
    </SitePage>
  );
}
