import { AssetList } from "@/components/asset-list";
import { calcMetadata } from "@/components/calc/page";
import { Section } from "@/components/pulse";
import { AreaPage, NotesAndNext } from "@/components/research";
import { ASSETS } from "@/content/asset-classes";

export const metadata = calcMetadata("asset-classes.html", "Asset Classes in India, Explained Plainly · ThisOrThat with Bhartendra", "Where your money can go, from fixed deposits to crypto: what each one is, how it can lose money, how easily you can sell, and how it is taxed. Education, not advice.");

const TOP = 15;
const ranged = ASSETS.filter((a) => a.range);

export default function Page() {
  return (
    <AreaPage area="learn" file="asset-classes.html" title="Every place your money can live" intro={`${ASSETS.length} kinds of asset in seven families. What each one is, how it can lose money, how easily you can sell it, and how it is taxed.`}
      disclaimer="This page is for education only. It is not investment advice, and nothing here is a recommendation to buy, sell or hold anything. The ranges are rough long-run figures, not promises. Past returns tell you what happened, not what will. Tax rules change; check the current year's rules or ask a tax professional. Before you invest, speak to a SEBI registered investment adviser.">
      <Section tone="muted" title="What long stretches have looked like" intro="Rough yearly returns over windows of about 10 to 20 years. Only the kinds with a public record we can name are drawn. The rest have no fair single range, so we do not give one.">
        <ul className="space-y-2">
          {ranged.map((a) => {
            const [lo, hi] = a.range!;
            return (
              <li key={a.id} className="grid items-center gap-x-6 gap-y-1 sm:grid-cols-[12rem_minmax(0,1fr)_11rem]">
                <a href={`#${a.id}`} className="flex min-h-11 items-center font-semibold underline decoration-foreground/25 underline-offset-4 hover:text-primary">{a.name}</a>
                <span aria-hidden className="relative row-start-2 h-6 sm:row-start-auto">
                  <i className="absolute inset-x-0 top-1/2 h-px bg-foreground/20" />
                  <i className="absolute inset-y-1 rounded-[4px] bg-primary" style={{ left: `${(lo / TOP) * 100}%`, width: `${((hi - lo) / TOP) * 100}%` }} />
                </span>
                <strong className="num row-start-3 sm:row-start-auto whitespace-nowrap sm:text-right">{lo}% to {hi}% a year</strong>
              </li>
            );
          })}
        </ul>
        <div aria-hidden className="num mt-2 hidden grid-cols-[12rem_minmax(0,1fr)_11rem] gap-x-6 text-[14px] text-muted-foreground sm:grid"><span /><span className="flex justify-between"><span>0%</span><span>5%</span><span>10%</span><span>15%</span></span><span /></div>
        <p className="mt-8 max-w-[72ch] text-lg"><strong>A range over 15 years hides the years inside it.</strong> The Nifty 50, with dividends, lost about 51% in 2008 and gained about 77% in 2009. No single year is promised to land inside these bars.</p>
      </Section>
      <Section title="One by one" intro="The words for loss, swings and selling are our own description. They are not a regulated measure.">
        <AssetList />
      </Section>
      <div className="border-t border-border">
        <NotesAndNext title="Before you use this page" next={[["asset-allocator.html", "See what a mix holds"], ["calc-plan.html", "Work out your full plan"], ["understanding-mutual-funds.html", "Understand fund categories"], ["money-person.html", "Ask someone registered"]]}
          notes={[
            ["There is no best one", "Each does a different job. Two questions narrow it down: when will you need this money, and how would you feel if it were down by a third that week?"],
            ["Where the ranges come from", "Equity funds: long-run history of the Nifty 50 and Nifty 500 total return indices, and AMFI category averages. Deposits and bonds: bank rates, and government and company bond yields from the RBI and CCIL. Gold: rupee price history from the World Gold Council. Real estate: the RBI House Price Index and what listed REITs pay out."],
            ["Different windows give different figures", "The fund categories page uses the last 10 years. This page uses longer stretches, so gold, for one, looks lower here."],
            ["About the tax lines", "They are short summaries of the rules for the year 2025-26, with the April 2026 change to gold bonds added. Your own case can differ."],
          ]} />
      </div>
    </AreaPage>
  );
}
