import { CATEGORIES } from "@/components/calc/categories";
import { FundMix } from "@/components/calc/mix";
import { CalcPage, calcMetadata } from "@/components/calc/page";
import { Questions } from "@/components/calc/questions";

export const metadata = calcMetadata("calc-mf-portfolio.html", "Equity fund mix explorer, This or That with Bhartendra", "See what a mix of equity fund categories holds underneath: how much sits in large, mid and small companies under SEBI's category rules. An education tool, not a recommendation.");

export default function Page() {
  return (
    <CalcPage file="calc-mf-portfolio.html" title="What sits underneath your funds?" next={["asset-allocator.html", "asset-classes.html", "calc-sip-reality.html"]}
      intro="Fund names can hide a lot of overlap. Put in any mix of categories and see the size of the companies it adds up to."
      limits="It uses SEBI's minimum category rules (October 2017 circular); actual portfolios differ. It does not name or pick any scheme or category.">
      <FundMix />
      <section className="border-y border-border bg-muted">
        <div className="shell grid gap-10 py-16 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div>
            <h2 className="text-3xl leading-tight font-bold tracking-tight">How SEBI defines each category</h2>
            <p className="mt-4 max-w-[46ch] text-muted-foreground">Large means the top 100 listed companies by size. Mid-sized means the next 150. Small means everything after that.</p>
          </div>
          <dl className="border-t border-border">
            {CATEGORIES.map((c) => <div key={c.key} className="grid gap-x-6 border-b border-border py-4 sm:grid-cols-[2fr_3fr]"><dt className="font-bold">{c.name}</dt><dd className="text-muted-foreground">{c.rule}</dd></div>)}
          </dl>
        </div>
      </section>
      <Questions items={[
        ["Am I buying the same thing twice?", "Two fund names can hold mostly the same companies. Compare their factsheets."],
        ["How much of this can fall hard?", "Mid-sized and small companies have fallen by half or more in past bad years. Check how big that part is."],
        ["When will I need this money?", "Equity of any size can take years to come back. Money you need soon has less time to wait."],
        ["Who can check it with me?", "A SEBI registered investment adviser can look at your whole situation."],
      ]} />
    </CalcPage>
  );
}
