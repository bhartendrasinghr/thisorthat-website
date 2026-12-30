import { calcMetadata } from "@/components/calc/page";
import { MoneyJobs } from "@/components/money-jobs";
import { AreaPage, NotesAndNext } from "@/components/research";

export const metadata = calcMetadata("one-money-job-a-month.html", "One money job a month. This or That with Bhartendra", "Twelve small money jobs, one for each month: your family’s money list, provident fund, tax, insurance, loans and more. Tick them off and add the year to your calendar.");

export default function Page() {
  return (
    <AreaPage area="general" file="one-money-job-a-month.html" title="One money job a month"
      intro="Most money jobs are small, and easy to put off. Here is one for each month, with three steps and the page that helps you do it."
      disclaimer="This page is for education only. It is a general list, not tax, legal or investment advice, and it does not know your situation. Nothing here is a recommendation to buy, hold or sell anything. For a decision about your own money, speak to a SEBI registered investment adviser or a chartered accountant.">
      <MoneyJobs />
      <NotesAndNext title="Good to know" next={[["money-dates.html", "See money dates you shouldn’t miss"], ["family-money-list.html", "Make a money list for your family"], ["calculators.html", "See all calculators"], ["ask.html", "What’s your money worry?"]]} notes={[
        ["The order is ours", "Tax has its own season, so March, April and July are about tax. The other jobs can be done in any month."],
        ["Some jobs won’t fit you", "If you have no provident fund or no loan, skip that month."],
        ["Official dates are kept elsewhere", "Money dates lists the last days we could confirm, each with a link to its official source. Check there before you act."],
      ]} />
    </AreaPage>
  );
}
