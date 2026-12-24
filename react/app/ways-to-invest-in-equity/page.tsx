import { calcMetadata } from "@/components/calc/page";
import { EquityRoutes } from "@/components/equity-routes";
import { AreaPage, NotesAndNext } from "@/components/research";
import data from "@/content/equity-routes.json";

export const metadata = calcMetadata("ways-to-invest-in-equity.html", `${data.routes.length} Ways to Invest in Equity in India · This or That with Bhartendra`, "Shares, funds, PMS, AIF, NPS, GIFT City and more: what you end up holding, how much you need to start, and how you get your money out. Education, not advice.");

export default function Page() {
  return (
    <AreaPage area="learn" file="ways-to-invest-in-equity.html" title="Ways to invest in equity"
      intro={`There are ${data.routes.length} routes in India. What changes is what you end up holding, how much you need to start, and how easily you get your money back.`}
      disclaimer="This page describes what exists. It is for education only. It is not investment advice and it does not recommend any route, product or provider. Investments in securities are subject to market risk; read all related documents carefully. Before you act on any of it, speak to a SEBI registered investment adviser.">
      <section className="shell pb-16">
        <h2 className="sr-only">All {data.routes.length} routes</h2>
        <EquityRoutes />
      </section>
      <div className="border-t border-border bg-muted">
        <NotesAndNext title="Three questions, before returns" next={[["understanding-mutual-funds.html", "Understand fund categories"], ["asset-classes.html", "Compare kinds of asset"], ["asset-allocator.html", "See what a mix holds"], ["money-person.html", "Ask someone registered"]]}
          notes={[
            ["What lands in your name?", "Several routes can hold the same companies, so their returns can look alike. What you own, and who decides, is different in each."],
            ["How much do you have?", "Some routes begin at a few hundred rupees and some at ₹1 crore. A route you cannot enter is not a choice, and that is fine."],
            ["When will you need it back?", "A five year lock-in does not suit money you need next year, however good the route looks."],
            ["About the minimums", "They are the rule or the usual provider minimum as we understand them, and they change. Check the current figure in the product's own document."],
          ]} />
      </div>
    </AreaPage>
  );
}
