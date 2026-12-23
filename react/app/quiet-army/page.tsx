import { Download } from "lucide-react";
import type { ReactNode } from "react";
import { calcMetadata } from "@/components/calc/page";
import { Section } from "@/components/pulse";
import { AreaPage, NextLinks } from "@/components/research";
import { ShareBars } from "@/components/share-bars";
import { Button } from "@/components/ui/button";
import { siteData } from "@/lib/site";

export const metadata = calcMetadata("quiet-army.html", "The quiet army: what 678 mutual fund distributors told Deloitte, ThisOrThat with Bhartendra", "1.88 lakh people decide whether India invests. The Human Link, by Wealthy and Monitor Deloitte, surveyed 678 of them across 17 cities. Every finding, chart by chart, plus the full report to download.");

const PDF = "reports/the-human-link-wealthy-monitor-deloitte-2026.pdf";
const bars = (rows: [string, number, string?][]) => rows.map(([k, v, t]) => ({ k, v, me: t === "me", quiet: t === "quiet" }));

const Source = ({ children }: { children: ReactNode }) => <p className="mt-5 max-w-[80ch] text-[15px] text-muted-foreground">{children}</p>;
const H3 = ({ children, sub }: { children: ReactNode; sub?: string }) => <div className="mb-5"><h3 className="text-2xl font-bold tracking-tight">{children}</h3>{sub && <p className="text-muted-foreground">{sub}</p>}</div>;
function Facts({ rows }: { rows: [string, string][] }) {
  return <dl className="num grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">{rows.map(([n, t]) => <div key={n + t}><dt className="text-5xl font-bold tracking-[-0.03em]">{n}</dt><dd className="mt-2 max-w-[34ch]">{t}</dd></div>)}</dl>;
}

export default function Page() {
  const yt = siteData<{ video_youtube_id: string }>("content/quiet-army.json").video_youtube_id;
  return (
    <AreaPage area="research" file="quiet-army.html" title="The quiet army"
      intro={<span className="num">1.88 lakh people decide whether India invests. A 2026 study by Wealthy and Monitor Deloitte asked 678 of them, in 17 cities, what the job looks like. We read it so you do not have to.</span>}
      disclaimer="Every figure on this page comes from The Human Link: Voice of the Mutual Fund Distributor in 2026, by Wealthy and Monitor Deloitte, with the page or figure number beside it. The report says its survey findings are directional and reflect 678 responses, not industry wide estimates. Nothing here is investment advice, a recommendation or a forecast. Mutual fund investments are subject to market risks; read all scheme related documents carefully. Before acting on any of it, speak to a SEBI registered investment adviser.">
      <section className="shell pb-16" aria-labelledby="film">
        <h2 id="film" className="mb-4 text-2xl font-bold tracking-tight">Watch the whole report in eight minutes</h2>
        <div className="aspect-video overflow-hidden rounded-xl bg-foreground">
          {yt
            ? <iframe src={`https://www.youtube-nocookie.com/embed/${yt}`} title="The quiet army, the report in eight minutes" loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen className="size-full" />
            : <video controls preload="none" playsInline poster="reports/quiet-army-poster.jpg" className="size-full"><source src="reports/quiet-army-summary.mp4" type="video/mp4" /><a href="reports/quiet-army-summary.mp4">Download the video</a></video>}
        </div>
      </section>

      <Section tone="muted" title="Most people have heard of mutual funds. Few own one" intro="Just over half of Indian households know what a mutual fund is. Under seven in a hundred own one. Closing that gap is the job, one conversation at a time.">
        <div className="grid gap-12 lg:grid-cols-[7fr_5fr] lg:items-center">
          <Facts rows={[["53%", "of households know about mutual funds or ETFs"], ["6.7%", "of households invest in them"], ["4%", "of all Indians are mutual fund investors, about 6.14 crore people"]]} />
          <figure>
            <div role="img" aria-label="A grid of one hundred squares. Four are blue, for the four in every hundred Indians who invest in mutual funds." className="grid max-w-[360px] grid-cols-20 gap-1 sm:grid-cols-20">
              {Array.from({ length: 100 }, (_, i) => <i key={i} className={`aspect-square rounded-[2px] ${i < 4 ? "bg-primary" : "bg-[#d3d1ca]"}`} />)}
            </div>
            <figcaption className="mt-3">Four in every hundred Indians</figcaption>
          </figure>
        </div>
        <Source>6.14 crore unique investors, March 2026, against a population of about 146 crore. Source: AMFI-Crisil Factbook 2026; UN Population Fund, via the report (p. 28).</Source>
        <div className="mt-14 max-w-[860px]">
          <H3 sub="Mutual fund assets as a percentage of GDP, December 2025">India is at under a third of the world average</H3>
          <ShareBars rows={bars([["United States", 145.5], ["Canada", 104.6], ["Brazil", 85.8], ["World average", 74.4, "quiet"], ["United Kingdom", 61.6], ["Japan", 61.2], ["South Korea", 46.2], ["India", 22.6, "me"]])} />
          <Source>Source: AMFI-Crisil Factbook 2026, World Bank, Crisil Intelligence; Monitor Deloitte analysis, via the report (p. 28, figure 5.1).</Source>
        </div>
        <div className="mt-14"><Facts rows={[["1 in 7,800", "Indians is a mutual fund distributor. There are about 1.88 lakh, up 80% in five years from 1.03 lakh in March 2021."], ["10 lakh", "distributors are needed, on AMFI's own roadmap, to reach 30 crore investors. That is about eight lakh more."]]} /></div>
      </Section>

      <Section title="Mostly one person, working alone" intro="Almost nobody starts out as a distributor. They come from somewhere else in finance, they are well educated, and they run the business on their own.">
        <div className="max-w-[860px]">
          <H3 sub="Share of distributors surveyed">What they did before</H3>
          <ShareBars rows={bars([["Insurance agent", 30], ["Bank or wealth manager", 22], ["Stock broker", 18], ["IT professional", 7], ["Started here", 6, "me"], ["CA or tax consultant", 6], ["Loan or card sales", 6]])} />
          <Source>71% previously worked in insurance, banking or broking. n = 678. Source: MFD Survey; Monitor Deloitte analysis, via the report (p. 13, figure 2.1).</Source>
        </div>
        <div className="mt-14"><Facts rows={[["72%", "run the practice entirely on their own. A further 13% work with a spouse or family member."], ["88%", "are graduates or postgraduates. 13% are chartered accountants, tax consultants or IT professionals."], ["64%", "manage under ₹10 crore. Fewer than 4% manage more than ₹75 crore."], ["51%", "of individual ARN holders are based beyond the top 30 cities, where 19% of the industry's money is."]]} /></div>
        <Source>Source: MFD Survey; AMFI-Crisil Factbook 2026; Cafemutual, via the report (pp. 13 to 14 and p. 9).</Source>
      </Section>

      <Section tone="muted" title="Money that comes through a person stays longer" intro="Share of assets held for more than five years, March 2026. This shows who stays longer. It does not show why: people who use a distributor may differ in other ways too.">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          {([["All mutual fund assets", 23.5, 14, "9.5"], ["SIP assets only", 34.4, 19.9, "14.5"]] as const).map(([t, a, b, gap]) => (
            <div key={t}><H3 sub={`A gap of ${gap} percentage points`}>{t}</H3><ShareBars max={34.4} rows={bars([["Through a distributor", a, "me"], ["Direct", b, "quiet"]])} /></div>
          ))}
        </div>
        <Source>Source: AMFI-Crisil Factbook 2026; Monitor Deloitte analysis, via the report (p. 11, figure 1.4).</Source>
        <div className="mt-14"><H3>What they do when markets fall</H3><Facts rows={[["44%", "talk to clients more often during bear markets."], ["52%", "encourage clients to continue or start SIPs when things look bad."], ["62%", "grew their monthly SIP book last year. 5% saw it shrink."]]} /></div>
        <Source>n = 678; SIP panel n = 671. More than one answer allowed. Source: MFD Survey; Monitor Deloitte analysis, via the report (p. 10, figure 1.3).</Source>
      </Section>

      <Section title="Fear and trust stop people more than paperwork does" intro="What distributors say gets in the way of winning a new client.">
        <div className="max-w-[860px]">
          <ShareBars rows={bars([["Market volatility", 50], ["Lack of trust", 47], ["Prefer FDs and gold", 40], ["Paperwork and KYC", 37], ["Would rather do it alone", 24]])} />
          <Source>n = 678, multiple responses allowed. Source: MFD Survey; Monitor Deloitte analysis, via the report (p. 15, figure 2.6).</Source>
        </div>
        <div className="mt-14"><H3>Is everyone leaving for direct plans and apps?</H3><Facts rows={[["10%", "of distributors name a move to direct or do-it-yourself as a reason clients stopped or redeemed."], ["45%", "say the client had reached their goal. That is the top reason."]]} /></div>
        <Source>Source: MFD Survey, via the report (p. 15, figure 2.8).</Source>
      </Section>

      <Section tone="muted" title="Three kinds of distributor" intro="Deloitte sorted all 678 by what they put first. The three groups want different things from the industry.">
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-3">
          {([["38%", "Product facilitators", "Carry out transactions and look after the relationship, with simpler systems.", ["65% use manual or basic digital tools", "53% say the role is still transaction led", "13% manage ₹25 crore or more"]],
            ["36%", "Client solutions partners", "Investor education, portfolio guidance and a wider range of products.", ["95% say their role has expanded", "72% invested in client education", "66% invested in a client database"]],
            ["26%", "Practice builders", "Expansion, technology and room to serve many more clients.", ["82% put growing the business first", "74% are digitally enabled or higher", "33% have a team of employees"]]] as const).map(([n, t, d, list]) => (
            <div key={t} className="num border-t border-foreground pt-5"><p className="text-5xl font-bold tracking-[-0.03em]">{n}</p><h3 className="mt-3 text-2xl font-bold tracking-tight">{t}</h3><p className="mt-1">{d}</p><ul className="mt-4">{list.map((x) => <li key={x} className="border-t border-border py-2.5">{x}</li>)}</ul></div>
          ))}
        </div>
        <Source>Score based classification of 678 respondents by dominant practice orientation. Source: Monitor Deloitte analysis, via the report (p. 17, figure 2.11).</Source>
      </Section>

      <Section title="Four in five already use AI" intro="Fewer than one in five of those use it for compliance. Use is higher in Tier 2 cities than in Tier 1.">
        <Facts rows={[["79%", "use AI tools. 30% use them extensively."], ["83%", "use them in Tier 2 cities, against 76% in Tier 1."], ["1%", "say they have never heard of these tools."]]} />
        <div className="mt-14 grid gap-14 lg:grid-cols-2 lg:gap-16">
          <div><H3 sub="Share of distributors who use AI tools">What they use it for</H3><ShareBars rows={bars([["Content creation", 58], ["Research", 57], ["Client communication", 49], ["Portfolio analysis", 48], ["Compliance", 18, "me"]])} /><Source>Multiple responses allowed. Source: MFD Survey; Monitor Deloitte analysis, via the report (p. 25, figure 4.6).</Source></div>
          <div>
            <H3 sub="Blue: fully digital practices. Grey: basic digital ones">Digital practices and basic ones</H3>
            <div className="space-y-6">{([["Confident about growth", 64, 23], ["SIP book grew", 72, 59], ["Finding clients is harder", 28, 52]] as const).map(([t, a, b]) => <div key={t}><h4 className="mb-2 font-bold">{t}</h4><ShareBars max={72} rows={bars([["Fully digital", a], ["Basic digital", b, "quiet"]])} /></div>)}</div>
            <Source>Fully integrated n = 172, basic digital n = 241. Self reported; these are associations, not proof of cause. Source: MFD Survey; Monitor Deloitte analysis, via the report (p. 23, figure 4.2).</Source>
          </div>
        </div>
      </Section>

      <Section tone="muted" title="Confident about the work, unsure who takes over">
        <Facts rows={[["74%", "are confident about growing over the next three years. It peaks at 82% among those with six to ten years in the job."], ["90%", "of those who name direct platforms and apps as a challenge are still confident about growth."], ["59%", "are confident among those worried about distribution income, the lowest of these three."]]} />
        <div className="mt-14 max-w-[860px]">
          <H3 sub="Share of distributors who answered">Who takes over the business?</H3>
          <ShareBars rows={bars([["Next generation already in", 25], ["Preparing them now", 22], ["Not settled", 53, "me"]])} />
          <Source>Not settled means a partner, an employee, a sale, or no plan at all. n = 587 eligible respondents. Source: MFD Survey, via the report (p. 31).</Source>
        </div>
      </Section>

      <section className="shell grid gap-12 py-16 lg:grid-cols-[7fr_5fr] lg:gap-16 lg:py-20">
        <div className="rounded-xl bg-tint p-6 sm:p-10">
          <h2 className="text-3xl font-bold tracking-tight">Read the full report</h2>
          <p className="num mt-3 text-lg">The Human Link: Voice of the Mutual Fund Distributor in 2026. 36 pages, with forewords from AMFI's chairman and chief executive and SEBI's executive director.</p>
          <Button asChild className="mt-6 h-13 rounded-[10px] px-6 text-lg font-semibold"><a href={PDF} download data-analytics="report_download"><Download aria-hidden className="size-5" />Download the PDF, 1.8 MB</a></Button>
          <p className="mt-5 text-[15px] text-[#4d4b45]">Published by Wealthy (Buildwealth Technologies Private Limited) and Deloitte Touche Tohmatsu India LLP. We did not write it, commission it or pay for it.</p>
        </div>
        <NextLinks links={[["mf-pulse.html", "Where the industry's money went this month"], ["market-pulse.html", "What the market did this month"], ["money-person.html", "Talk to a human"]]} />
      </section>
    </AreaPage>
  );
}
