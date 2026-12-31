import { calcMetadata } from "@/components/calc/page";
import { AreaPage, NotesAndNext } from "@/components/research";
import { SendCheck } from "@/components/send-check";

export const metadata = calcMetadata("check-before-you-send-money.html", "Check before you send money. This or That with Bhartendra", "Stock tip groups, trading apps, UPI IDs and police video calls: how to check each one on official sites before you pay, and what to do if money has gone.");

export default function Page() {
  return (
    <AreaPage area="general" file="check-before-you-send-money.html" title="Check before you send money"
      intro="Someone wants you to pay, join a group or install an app. Take two minutes to check it on an official site first."
      disclaimer="This page is for education only. It is not legal or investment advice. Being on SEBI’s list does not make an investment safe or right for you. For a decision about your own money, speak to a SEBI registered investment adviser.">
      <SendCheck />
      <NotesAndNext title="Good to know" next={[["family-money-list.html", "Make a money list for your family"], ["money-dates.html", "See money dates you shouldn’t miss"], ["ask.html", "What’s your money worry?"]]} notes={[
        ["This page can’t judge a message", "It shows you where to look. If you still aren’t sure, don’t pay."],
        ["Registered doesn’t mean safe", "SEBI’s list tells you who is registered. It doesn’t tell you if an investment is good, or if it suits you."],
        ["Outside SEBI’s list, you lose its help", <>SEBI says its complaint and dispute systems aren’t available if you invest through someone who isn’t registered. <a href="https://www.sebi.gov.in/sebi_data/attachdocs/may-2025/1746621138080.pdf" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">Read SEBI’s note</a></>],
      ]} />
    </AreaPage>
  );
}
