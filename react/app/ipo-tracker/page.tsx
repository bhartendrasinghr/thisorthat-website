import { calcMetadata } from "@/components/calc/page";
import { IpoYears } from "@/components/ipo-years";
import { NotesAndNext, ResearchPage } from "@/components/research";

export const metadata = calcMetadata("ipo-tracker.html", "Every mainboard IPO since 2021, and what it did. ThisOrThat with Bhartendra", "Mainboard IPOs listed on the NSE since October 2021, year by year. What one lakh rupees put in on listing day became, checked against splits and bonuses. Education, not advice.");

export default function Page() {
  return (
    <ResearchPage file="ipo-tracker.html" title="What happened to every IPO since 2021?"
      intro="Each one arrived with a queue and a grey market premium. This is what they were worth later, measured from the first day you could buy them."
      disclaimer="Every figure on this page is arithmetic on closing prices and corporate action records published by the NSE. It is provided for education only. It is not investment advice, not a recommendation, and not a ranking of any company. Past returns tell you what happened, not what will. Investments in securities are subject to market risk; read all related documents carefully. Before you act on any of it, speak to a SEBI registered investment adviser.">
      <IpoYears />
      <NotesAndNext title="How to read this" next={[["ipo-checker.html", "Check the one you invested in"], ["funds.html", "Look up any fund"], ["money-person.html", "Ask someone registered"]]} notes={[
        ["It does not say IPOs are bad", "Some multiplied. It shows how wide the spread of outcomes was, which the queue at the start does not tell you."],
        ["Mainboard, new companies", "SME listings are left out, and so is anything already trading elsewhere before it joined the main board. A few demergers may still slip in."],
        ["Dividends are not counted", "These are price returns. Companies that paid dividends did better than shown."],
        ["How the figures are worked out", "Entry is the closing price on the first day of trading, from the NSE's daily record. Where a split or bonus followed, that price is restated in today's share terms before any return is worked out."],
        ["We are not telling you what to buy", "This is arithmetic on published prices, not a view on any company. Picking one for you is advice, and that takes a registration we do not hold."],
      ]} />
    </ResearchPage>
  );
}
