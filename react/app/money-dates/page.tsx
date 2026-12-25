import { calcMetadata } from "@/components/calc/page";
import { MoneyDatesBoard } from "@/components/money-dates";
import { Newsletter } from "@/components/newsletter";
import { AreaPage, NotesAndNext } from "@/components/research";
import { fullDate } from "@/lib/format";
import type { MoneyDates } from "@/lib/money-dates";
import { siteData } from "@/lib/site";

export const metadata = calcMetadata("money-dates.html", "Money dates: what is due and what is changing. This or That with Bhartendra", "Tax deadlines, PPF, gold bonds, RBI and Budget dates, and rule changes for investors and mutual fund distributors. Pick what applies to you and add it to your calendar.");

export default function Page() {
  const data = siteData<MoneyDates>("content/money-dates.json");
  return (
    <AreaPage area="general" file="money-dates.html" title="Money dates you shouldn’t miss"
      intro="Tell us what applies to you. We’ll show what is due, what is coming and which rules have changed."
      disclaimer="These dates are for education only. They are not tax, legal or investment advice, and nothing here is a recommendation to buy or sell anything. Governments and regulators can move dates at short notice, so check the official source before you act. For a decision about your own money, speak to a SEBI registered investment adviser or a chartered accountant.">
      <MoneyDatesBoard data={data} />
      <NotesAndNext title="About these dates" next={[["market-pulse.html", "What moved your money this month"], ["calculators.html", "See all calculators"], ["ask.html", "What’s your money worry?"]]} notes={[
        ["When we last checked", `${fullDate(Date.parse(`${data.checked}T00:00:00Z`))}. Each date links to where we found it.`],
        ["Dates can move", "A holiday or a government notice can change one. If you put these in your calendar, look here again before you act."],
        ["What we save", "Your choices, your own dates and your ticks are kept in this browser. Clear your browser data and they are gone. They don’t follow you to another phone."],
      ]} />
      <Newsletter page="money-dates" />
    </AreaPage>
  );
}
