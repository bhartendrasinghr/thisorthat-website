import { calcMetadata } from "@/components/calc/page";
import { MoneyDatesBoard } from "@/components/money-dates";
import { AreaPage, NotesAndNext } from "@/components/research";
import { fullDate } from "@/lib/format";
import type { MoneyDates } from "@/lib/money-dates";
import { siteData } from "@/lib/site";

export const metadata = calcMetadata("money-dates.html", "Money dates: what is due and what is changing. This or That with Bhartendra", "Tax deadlines, PPF, gold bonds, RBI dates, and rule changes for investors and mutual fund distributors. Pick what applies to you, see it month by month and add it to your calendar.");

export default function Page() {
  const data = siteData<MoneyDates>("content/money-dates.json");
  return (
    <AreaPage area="general" file="money-dates.html" title="Money dates you shouldn’t miss"
      intro="Tell us what applies to you. We’ll show what is due, what is coming and which rules have changed."
      disclaimer="These dates are for education only. They are not tax, legal or investment advice, and nothing here is a recommendation to buy or sell anything. Governments and regulators can move dates at short notice, so check the official source before you act. For a decision about your own money, speak to a SEBI registered investment adviser or a chartered accountant.">
      <MoneyDatesBoard data={data} />
      <NotesAndNext title="About these dates" next={[["one-money-job-a-month.html", "Do one money job a month"], ["market-pulse.html", "What moved your money this month"], ["family-money-list.html", "Make a money list for your family"], ["calculators.html", "See all calculators"], ["ask.html", "What’s your money worry?"]]} notes={[
        ["Only confirmed dates", "We list a date only when an official source gives it. If something has not been announced yet, like the next Budget, you won’t see it here."],
        ["Where the dates come from", `We use the government, RBI, SEBI, AMFI or the registrar that sets the date, and link to it under each one. We last went through the whole list on ${fullDate(Date.parse(`${data.checked}T00:00:00Z`))}.`],
        ["Dates can move", "A holiday or a government notice can change one. Look at the official page before you act, even if the date is in your calendar."],
      ]} />
    </AreaPage>
  );
}
