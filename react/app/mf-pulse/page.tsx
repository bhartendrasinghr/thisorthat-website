import { calcMetadata } from "@/components/calc/page";
import { FundHouses } from "@/components/fund-houses";
import { PlainTable, Section, ZeroBars } from "@/components/pulse";
import { FlowsByKind, MonthBars, SipLine } from "@/components/pulse-charts";
import { NextLinks, ResearchPage } from "@/components/research";
import { fullDate, inr, monthYear, signed } from "@/lib/format";
import { daysIn, type HistoryMonth, joinMonths, type Kinds, sipSeries, type SipMonth, streak } from "@/lib/mf-pulse";
import { siteData } from "@/lib/site";

type Data = {
  month: string; month_short: string; prev_month_short: string; year_ago_short: string; asof: string; generated: string; next_month?: string; next_due?: string;
  industry: { aum: number; aum_prev: number; aum_mom: number; flow: number; folios: number; folios_prev: number | null };
  equity: { flow: number; flow_prev: number }; passive: { flow: number; share: number };
  segments: { k: string; aum: number; aum_prev: number | null; mom: number | null; yoy: number | null; total?: boolean }[];
  equity_cats: { k: string; flow: number; flow_prev: number; aum: number; aum_mom: number; schemes: number | null }[];
  passive_rows: { k: string; flow: number }[]; months: ({ m: string; m_iso: string } & Kinds)[];
  nfo?: { grand: { count: number; raised: number }; groups: { k: string; count: number; raised: number }[] };
  sif?: { aum: number; flow: number; schemes: number; folios: number; mom: number }; note_pdf?: string;
};
type Copy = {
  edition: string; updated: string; title: string; intro: string; take?: { asof: string; heading: string; body: string }; how_to_read: string; equity_note?: string; passive_note?: string;
  leaderboard: { quarter: string; note: string; rows: { k: string; aaum: number; share: number; qoq: number | null }[] };
  market?: { asof: string; note: string; rows: { k: string; v: string; sub: string }[] };
  news?: { window: string; note: string; rows: { d: string; t: string; v: string }[] }; definitions: { k: string; v: string }[]; sources: { k: string; url: string }[];
};
const at = (iso: string) => Date.parse(`${iso.length === 7 ? `${iso}-01` : iso}T00:00:00Z`);
const on = (iso: string) => fullDate(at(iso));
const minus = (n: number) => (n < 0 ? "\u2212" : "");
const plain = (n: number) => `${minus(n)}${inr(Math.abs(Math.round(n)))}`;
const crore = (n: number) => (Math.abs(n) >= 1e5 ? `${minus(n)}₹${(Math.abs(n) / 1e5).toFixed(2)} lakh crore` : `${minus(n)}₹${inr(Math.abs(Math.round(n)))} crore`);
const change = (n: number | null) => (n == null ? "" : signed(n));

export const metadata = calcMetadata("mf-pulse.html", "MF Industry Pulse, This or That with Bhartendra", "What India bought and sold through mutual funds, month by month, from AMFI's own figures: equity, debt, SIPs, passive funds and fund houses. Education, not advice.");

export default function Page() {
  const d = siteData<Data>("mf-pulse-data.json"), c = siteData<Copy>("content/mf-pulse.json");
  const h = siteData<{ months: HistoryMonth[]; sip: Record<string, SipMonth> }>("mf-pulse-history.json");
  const months = joinMonths(h.months, d.months), run = streak(months), lastOut = months.findLast((r) => r.equity <= 0);
  const outs = months.filter((r) => r.equity <= 0).length;
  const sips = sipSeries(h.sip), sip = sips[sips.length - 1], firstSip = sips[0];
  const added = d.industry.folios_prev == null ? null : d.industry.folios - d.industry.folios_prev;
  // Notes are written by hand, sometimes for an earlier month than the figures beside them. Say which.
  // A note written for an older month does not belong under this month's figures.
  const note = (text?: string) => (c.edition === d.month ? text : "");
  const lead = [
    ["Money the industry holds", crore(d.industry.aum), `${signed(d.industry.aum_mom)} on the month. About ₹${((d.industry.aum * 1e7) / d.industry.folios / 1e5).toFixed(2)} lakh for each account.`],
    ["Into equity funds, after withdrawals", crore(d.equity.flow), `Against ${crore(d.equity.flow_prev)} in ${d.prev_month_short}.`],
    ...(sip ? [[`Monthly SIPs, ${monthYear(at(sip.m))}`, crore(sip.v), `₹${inr(sip.v / daysIn(sip.m))} crore a day${sip.accounts ? `, from ${sip.accounts.toFixed(2)} crore accounts` : ""}.`]] : []),
  ];
  return (
    <ResearchPage file="mf-pulse.html" title={c.title} intro={c.intro}
      disclaimer="Nothing here is investment advice, a recommendation, or a forecast. It describes what has already happened. A category taking in money is not a category you should buy, and a category losing money is not one you should sell. Fund houses are listed by size, which says nothing about quality. Before acting on any of it, speak to a SEBI registered investment adviser.">
      <div className="shell pb-16">
        <p className="mb-5 max-w-[80ch] text-muted-foreground"><strong className="text-foreground">{d.month}</strong>, the latest month AMFI has reported, read on {on(d.generated)}.{d.next_month && d.next_due && ` ${d.next_month} is expected around ${on(d.next_due)}.`}</p>
        <div className="on-ink rounded-xl bg-foreground p-6 text-white sm:p-8">
          <dl className="grid gap-8 md:grid-cols-3">
            {lead.map(([k, v, s]) => <div key={k}><dt className="text-[#ded9cd]">{k}</dt><dd><span className="num mt-1 block text-3xl leading-tight font-bold tracking-tight lg:text-4xl">{v}</span><span className="num mt-2 block text-[15px] text-[#c9c3b5]">{s}</span></dd></div>)}
          </dl>
          <div className="mt-10 border-t border-white/15 pt-8">
            <h2 className="max-w-[30ch] text-2xl font-bold tracking-tight sm:text-3xl">{run > 1 ? `${run} months in a row of money going into equity funds` : "Money into equity funds, month by month"}</h2>
            <p className="mt-2 max-w-[72ch] text-[#c9c3b5]">Each bar is one month: what came into equity funds minus what went out.{lastOut ? ` Red marks the ${outs} months when more went out, most recently in ${monthYear(at(lastOut.m))}.` : ""}</p>
            <div className="mt-5"><MonthBars onInk rows={months.map((r) => ({ m: r.m, v: r.equity }))} label={`Net money into equity funds each month from ${monthYear(at(months[0].m))} to ${monthYear(at(months[months.length - 1].m))}. The last ${run} months are all positive.`} /></div>
          </div>
        </div>
        <dl className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-3">
          {([
            ["Investor accounts (folios)", `${(d.industry.folios / 1e7).toFixed(2)} crore`, added == null ? "" : `${plain(added / 1e5)} lakh ${added < 0 ? "fewer" : "more"} than the month before`],
            ["All funds together", crore(d.industry.flow), "Mostly company treasuries moving cash, not families"],
            ["Into passive funds", crore(d.passive.flow), `${d.passive.share}% of all money is now in index funds and ETFs`],
          ] as const).map(([k, v, s]) => <div key={k} className="border-t border-foreground/20 pt-4"><dt className="text-muted-foreground">{k}</dt><dd><strong className="num text-2xl font-bold">{v}</strong><span className="num mt-1 block text-[15px] text-muted-foreground">{s}</span></dd></div>)}
        </dl>
      </div>

      {c.take && (
        <section className="bg-tint"><div className="shell py-14"><h2 className="text-2xl font-bold tracking-tight">{c.take.heading}</h2><p className="mt-3 max-w-[62ch] text-xl leading-relaxed">{c.take.body}</p><p className="mt-4 text-[15px] text-[#4d4a42]">About {c.edition}. Written on {on(c.take.asof)}.</p></div></section>
      )}

      {sips.length > 6 && (
        <Section title="The money that arrives by itself" intro="A SIP is a standing instruction: a fixed amount leaves the bank on a fixed date, and nobody has to decide anything that month.">
          <div className="grid items-end gap-10 lg:grid-cols-[8fr_4fr]">
            <div><p className="mb-2 font-semibold">Monthly SIP money, ₹ crore</p><SipLine rows={sips} /></div>
            <dl className="space-y-5">
              {([
                [`In ${monthYear(at(sip.m))}`, crore(sip.v)], [`Since ${monthYear(at(firstSip.m))}`, signed((sip.v / firstSip.v - 1) * 100)],
                ...(sip.accounts ? [["Live SIP accounts", `${sip.accounts.toFixed(2)} crore`]] : []), ...(sip.assets ? [["Built up so far", `₹${sip.assets.toFixed(2)} lakh crore`]] : []),
              ]).map(([k, v]) => <div key={k} className="border-t border-border pt-3"><dt className="text-muted-foreground">{k}</dt><dd className="num text-2xl font-bold">{v}</dd></div>)}
            </dl>
          </div>
        </Section>
      )}

      <Section tone="muted" title={`What people bought over ${months.slice(-24).length} months`} intro={c.how_to_read}>
        <FlowsByKind rows={months.slice(-24)} />
        <h3 className="mt-12 mb-3 text-xl font-bold">The last {d.months.length} months in full, ₹ crore</h3>
        <PlainTable label="Monthly flows" head={["Month", "Equity", "Debt", "Hybrid", "Passive", "Everything", "SIPs"]}
          rows={d.months.map((m) => ({ key: m.m_iso, cells: [m.m, ...[m.equity, m.debt, m.hybrid, m.passive, m.total].map(plain), h.sip[m.m_iso.slice(0, 7)]?.contribution == null ? "Not yet out" : plain(h.sip[m.m_iso.slice(0, 7)].contribution as number)] }))} />
      </Section>

      <Section title="What the industry holds" intro={`At the end of ${d.month}, in ₹ lakh crore. The yearly change compares with ${d.year_ago_short}.`}>
        <PlainTable label="Assets by kind of fund" head={["Kind of fund", d.month_short, d.prev_month_short, "On the month", "On the year"]}
          rows={d.segments.map((s) => ({ key: s.k, total: s.total, cells: [s.total ? "Everything" : s.k, (s.aum / 1e5).toFixed(2), s.aum_prev == null ? "" : (s.aum_prev / 1e5).toFixed(2), change(s.mom), change(s.yoy)] }))} />
        <h3 className="mt-14 text-xl font-bold">Inside passive funds</h3>
        <p className="mt-1 mb-5 max-w-[72ch] text-muted-foreground">Net money in {d.month}, ₹ crore. {note(c.passive_note)}</p>
        <div className="max-w-[860px]"><ZeroBars rows={d.passive_rows.map((r) => ({ k: r.k, v: r.flow }))} format={plain} /></div>
      </Section>

      <Section tone="muted" title="Which kinds of equity fund took in money" intro={<>Net money in {d.month}, ₹ crore. {note(c.equity_note)}</>}>
        <div className="max-w-[860px]"><ZeroBars rows={d.equity_cats.map((r) => ({ k: r.k, v: r.flow }))} format={plain} /></div>
        <details className="group mt-8 border-y border-foreground/20">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-lg font-semibold text-primary [&::-webkit-details-marker]:hidden">See it as a table, with assets and last month<span aria-hidden className="text-2xl leading-none transition-transform duration-200 group-open:rotate-45">+</span></summary>
          <div className="pb-6"><PlainTable label="Equity categories" head={["Category", d.month_short, d.prev_month_short, "Assets", "Assets, on the month", "Schemes"]} rows={d.equity_cats.map((r) => ({ key: r.k, cells: [r.k, plain(r.flow), plain(r.flow_prev), plain(r.aum), change(r.aum_mom), r.schemes ?? ""] }))} /></div>
        </details>
      </Section>

      <Section title="Who manages India’s money" intro={`Average assets for ${c.leaderboard.quarter}, largest first. Size is a fact about a fund house, not a mark of quality. AMFI publishes this four times a year.`}><FundHouses rows={c.leaderboard.rows} /></Section>

      {c.market && (
        <Section tone="muted" title="Foreign and Indian institutions" intro={`${c.market.note} Written on ${on(c.market.asof)}.`}>
          <dl className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{c.market.rows.map((r) => <div key={r.k} className="border-t border-foreground/20 pt-4"><dt className="font-semibold">{r.k}</dt><dd><span className="num mt-1 block text-3xl font-bold tracking-tight">{r.v}</span><span className="mt-1 block text-[15px] text-muted-foreground">{r.sub}</span></dd></div>)}</dl>
        </Section>
      )}

      {(d.nfo || d.sif) && (
        <Section title="What launched, and what it gathered" intro={`New schemes reported for ${d.month}.`}>
          {d.nfo && <PlainTable label="New schemes" head={["Kind", "New funds", "They gathered"]} rows={[...d.nfo.groups.map((g) => ({ key: g.k, cells: [g.k.replace(/ Schemes?$/, ""), g.count, crore(g.raised)] })), { key: "all", total: true, cells: ["All", d.nfo.grand.count, crore(d.nfo.grand.raised)] }]} />}
          {d.sif && <p className="num mt-8 max-w-[72ch] text-lg"><strong>Specialised investment funds</strong> hold {crore(d.sif.aum)} across {d.sif.schemes} schemes, {signed(d.sif.mom)} on the month. The minimum is ₹10 lakh.</p>}
        </Section>
      )}

      {c.news && c.news.rows.length > 0 && (
        <Section title={`Industry news, ${c.news.window}`} intro={c.news.note}>
          <ul className="border-t border-border">
            {c.news.rows.map((r) => <li key={r.d + r.v} className="grid gap-x-6 border-b border-border py-4 sm:grid-cols-[5rem_8rem_1fr]"><span className="num text-muted-foreground">{r.d}</span><span className="hidden text-muted-foreground sm:block">{r.t}</span><span className="max-w-[72ch] font-semibold">{r.v}</span></li>)}
          </ul>
        </Section>
      )}

      <Section tone="muted" title="The words, without the jargon"><dl className="grid gap-x-12 gap-y-7 md:grid-cols-2">{c.definitions.map((x) => <div key={x.k}><dt className="text-lg font-bold">{x.k}</dt><dd className="mt-1 text-[#4d4a42]">{x.v}</dd></div>)}</dl></Section>
      <section className="shell py-16">
        <NextLinks links={[["market-pulse.html", "See what moved your money: Market Pulse"], ["quiet-army.html", "Who moves this money: 678 distributors, surveyed"], ["money-person.html", "Ask someone registered"]]} />
        <p className="mt-8 text-[15px] text-muted-foreground">Sources: {[...c.sources, ...(d.note_pdf ? [{ k: `AMFI monthly note, ${d.month}`, url: d.note_pdf }] : [])].map((s, i) => <span key={s.url}>{i > 0 && ", "}<a href={s.url} target="_blank" rel="noopener" className="underline underline-offset-4 hover:text-primary">{s.k}</a></span>)}.</p>
      </section>
    </ResearchPage>
  );
}
