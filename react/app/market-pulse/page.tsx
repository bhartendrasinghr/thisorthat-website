import { ArrowDown, ArrowUp } from "lucide-react";
import { calcMetadata } from "@/components/calc/page";
import { Section, ZeroBars } from "@/components/pulse";
import { NextLinks, ResearchPage } from "@/components/research";
import { fullDate } from "@/lib/format";
import { siteData } from "@/lib/site";

type Figure = { k: string; plain?: string; v: string; sub: string; means?: string; asof: string; auto?: boolean };
type Pulse = {
  edition: string; updated: string; auto_refreshed?: string; title: string; intro: string; scoreboard_note: string; scoreboard: Figure[];
  short?: { heading: string; points: { t: string; b: string }[] };
  chain_intro: string; chain: { k: string; v: string; dir: string; why: string }[]; control: { title: string; items: { k: string; v: string }[] };
  tracker_groups: { name: string; blurb: string; cards: (Figure & { tag: string; why: string; freq: string; src: string })[] }[];
  assets: { title: string; unit: string; src: string; rows: { k: string; v: number }[] };
  world: { title: string; unit: string; note: string; rows: { k: string; v: number; me?: boolean }[] };
  gap: { title: string; blurb: string; src: string; rows: { k: string; fund: number; investor: number }[] };
  watching: { k: string; v: string }[]; ten: { k: string; f: string }[]; sources: string;
};
const TAG: Record<string, string> = { headwind: "Usually bad for Indian shares", tailwind: "Usually good for Indian shares", mixed: "Cuts both ways", watch: "Worth watching" };
const on = (iso: string) => fullDate(Date.parse(`${iso}T00:00:00Z`));

export const metadata = calcMetadata("market-pulse.html", "Market Pulse, This or That with Bhartendra", "What moved your money this month: shares, gold, oil, the rupee and interest rates in plain words, each figure with its date. Education, not advice.");

export default function Page() {
  const d = siteData<Pulse>("content/market-pulse.json");
  const low = Math.min(0, ...d.gap.rows.map((r) => r.investor)), span = Math.max(...d.gap.rows.map((r) => Math.max(r.fund, r.investor))) - low;
  const x = (n: number) => ((n - low) / span) * 100;
  return (
    <ResearchPage file="market-pulse.html" title={d.title} intro={d.intro}
      disclaimer="Nothing here is investment advice, a recommendation, or a forecast. It describes what has already happened. Past returns tell you what happened, not what will. Before acting on any of it, speak to a SEBI registered investment adviser.">
      <div className="shell pb-16">
        <p className="mb-5 text-muted-foreground"><strong className="text-foreground">{d.edition}</strong>. Written on {on(d.updated)}{d.auto_refreshed && `, with market prices to ${on(d.auto_refreshed)}`}.</p>
        {d.short && (
          <div className="on-ink rounded-xl bg-foreground p-6 text-white sm:p-8">
            <h2 className="text-3xl font-bold tracking-tight">{d.short.heading}</h2>
            <dl className="mt-6 grid gap-8 border-t border-white/15 pt-6 lg:grid-cols-3">
              {d.short.points.map((p) => <div key={p.t}><dt className="text-xl leading-snug font-bold">{p.t}</dt><dd className="mt-2 text-[#ded9cd]">{p.b}</dd></div>)}
            </dl>
          </div>
        )}
      </div>

      <Section tone="muted" title="The year so far" intro={`Seen ${d.scoreboard_note.replace(/^in rupees, /, "in rupees ")}. Every figure carries the date it was true on.`}>
        <dl className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {d.scoreboard.map((s) => (
            <div key={s.k} className="border-t border-foreground/20 pt-4">
              <dt className="font-semibold">{s.plain ?? s.k}</dt>
              <dd>
                <span className="num mt-1 block text-4xl font-bold tracking-tight">{s.v}</span>
                <span className="num mt-1 block text-[15px] text-muted-foreground">{s.sub}. As of {on(s.asof)}.</span>
                {s.means && <span className="mt-3 block">{s.means}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="From a ship of oil to your statement" intro={d.chain_intro}>
        <ol className="grid border-t border-border lg:grid-cols-6 lg:border-t-0">
          {d.chain.map((c) => (
            <li key={c.k} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-border py-5 lg:block lg:border-t lg:border-b-0 lg:border-t-foreground/25 lg:pr-5">
              <h3 className="font-semibold">{c.k}</h3>
              <p className="num flex items-center gap-1.5 text-2xl font-bold tracking-tight">{c.v}{c.dir === "up" ? <ArrowUp aria-label="rising" className="size-5" /> : c.dir === "down" ? <ArrowDown aria-label="falling" className="size-5" /> : null}</p>
              <p className="col-span-2 mt-1 text-[15px] text-muted-foreground">{c.why}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 rounded-xl bg-tint p-6 sm:p-8">
          <h3 className="text-2xl font-bold tracking-tight">{d.control.title} are yours</h3>
          <dl className="mt-5 grid gap-6 sm:grid-cols-3">{d.control.items.map((i) => <div key={i.k}><dt className="text-lg font-bold">{i.k}</dt><dd className="mt-1">{i.v}</dd></div>)}</dl>
        </div>
      </Section>

      <Section tone="muted" title="The world this year" intro="These two charts come from a licensed monthly report, so they can be older than the figures above.">
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-16">
          {[d.assets, d.world].map((c) => <div key={c.title}><h3 className="text-xl font-bold">{c.title}</h3><p className="mb-5 text-muted-foreground">{c.unit}</p><ZeroBars rows={c.rows} /></div>)}
        </div>
        <p className="mt-8 max-w-[80ch] text-muted-foreground">{d.world.note}</p>
        <p className="mt-2 text-[15px] text-muted-foreground">Source for both: {d.assets.src}.</p>
      </Section>

      <Section title={d.gap.title} intro={d.gap.blurb}>
        <p className="flex flex-wrap gap-x-6 gap-y-1 text-[15px]"><span className="flex items-center gap-2"><i aria-hidden className="size-3.5 rounded-full bg-primary" />What the fund earned</span><span className="flex items-center gap-2"><i aria-hidden className="size-3.5 rounded-full border-[3px] border-foreground bg-background" />What the average investor earned</span></p>
        <ul className="mt-4 border-t border-border">
          {d.gap.rows.map((r) => (
            <li key={r.k} className="border-b border-border py-5">
              <p className="num flex flex-wrap justify-between gap-x-6"><strong className="text-lg">{r.k}</strong><span>Fund <strong>{r.fund.toFixed(1)}%</strong>, investor <strong>{r.investor.toFixed(1).replace("-", "\u2212")}%</strong></span></p>
              <div aria-hidden className="relative mx-2 mt-4 h-4">
                <i className="absolute top-1.5 h-1 w-full rounded-full bg-muted" />
                <i className="absolute top-1.5 h-1 bg-foreground/30" style={{ left: `${x(Math.min(r.fund, r.investor))}%`, width: `${Math.abs(x(r.fund) - x(r.investor))}%` }} />
                <i className="absolute top-0 -ml-2 size-4 rounded-full border-[3px] border-foreground bg-background" style={{ left: `${x(r.investor)}%` }} />
                <i className="absolute top-0 -ml-2 size-4 rounded-full bg-primary" style={{ left: `${x(r.fund)}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[15px] text-muted-foreground">Yearly returns by type of fund. Source: {d.gap.src}</p>
      </Section>

      {d.tracker_groups.map((g) => (
        <Section key={g.name} tone="muted" title={`${g.name}, in detail`} intro={g.blurb}>
          <div className="border-t border-foreground/20">
            {g.cards.map((c) => (
              <details key={c.k} className="group border-b border-border">
                <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 py-3 [&::-webkit-details-marker]:hidden">
                  <span className="flex-1"><strong className="block text-lg leading-tight">{c.plain ?? c.k}</strong><span className="text-[15px] text-muted-foreground">{TAG[c.tag] ?? "Worth watching"}</span></span>
                  <span className="num text-xl font-bold">{c.v}</span>
                  <span aria-hidden className="text-2xl leading-none text-primary transition-transform duration-200 group-open:rotate-45">+</span>
                </summary>
                <div className="max-w-[70ch] space-y-2 pb-6"><p className="num font-semibold">{c.plain && `${c.k}. `}{c.sub.replace(/\.$/, "")}.</p>{c.means && <p>{c.means}</p>}<p>{c.why}</p><p className="text-[15px] text-muted-foreground">As of {on(c.asof)}. Source: {c.src}.</p></div>
              </details>
            ))}
          </div>
        </Section>
      ))}

      <section className="shell grid gap-14 py-16 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">What we are watching</h2>
          <dl className="mt-6 space-y-6">{d.watching.map((w) => <div key={w.k}><dt className="text-xl font-bold">{w.k}</dt><dd className="mt-1 text-muted-foreground">{w.v}</dd></div>)}</dl>
        </div>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">If you track only ten things</h2>
          <ol className="mt-6 border-t border-border">{d.ten.map((t) => <li key={t.k} className="flex items-baseline justify-between gap-6 border-b border-border py-3"><span className="font-semibold">{t.k}</span><span className="shrink-0 text-[15px] text-muted-foreground">{t.f}</span></li>)}</ol>
        </div>
      </section>
      <section className="shell pb-16"><NextLinks links={[["mf-pulse.html", "See what India bought and sold: Industry Pulse"], ["category-compass.html", "Each equity category against its own past"], ["money-person.html", "Ask someone registered"]]} /><p className="mt-8 max-w-[90ch] text-[15px] text-muted-foreground">{d.sources}</p></section>
    </ResearchPage>
  );
}
