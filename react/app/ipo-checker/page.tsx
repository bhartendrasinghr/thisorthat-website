import { calcMetadata } from "@/components/calc/page";
import { IpoCheck } from "@/components/ipo-check";
import { NextLinks, ResearchPage } from "@/components/research";

export const metadata = calcMetadata("ipo-checker.html", "How did your IPO really do? ThisOrThat with Bhartendra", "Look up NSE mainboard IPOs since 2016. See the listing day, the return since the issue price, and how the same money would have done in the Nifty 50. Education, not advice.");

export default function Page() {
  return (
    <ResearchPage file="ipo-checker.html" title="How did your IPO really do?"
      intro="Look up a mainboard IPO on the NSE since 2016. See its listing day, what the money became, and what the Nifty 50 did over the same days."
      disclaimer="For education only. Not investment advice, not a recommendation, and not a ranking. It describes companies that have already listed and says nothing about any IPO still to open. Past returns tell you what happened, not what will. Before acting on any of it, speak to a SEBI registered investment adviser.">
      <IpoCheck />
      <section className="shell pb-16"><NextLinks links={[["ipo-tracker.html", "See what every IPO since 2021 did, year by year"], ["funds.html", "Look up any fund"], ["money-person.html", "Ask someone registered"]]} /></section>
    </ResearchPage>
  );
}
