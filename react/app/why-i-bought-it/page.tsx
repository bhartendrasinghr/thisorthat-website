import { calcMetadata } from "@/components/calc/page";
import { Reasons } from "@/components/reasons";
import { AreaPage, NotesAndNext } from "@/components/research";

export const metadata = calcMetadata("why-i-bought-it.html", "Why did I buy this? This or That with Bhartendra", "Write one line for every fund and share you own: why you bought it, what it is for, and what would show you were wrong. Nothing you type is sent to us.");

export default function Page() {
  return (
    <AreaPage area="general" file="why-i-bought-it.html" title="Why did I buy this?"
      intro="Write down your reason for each fund and share you own. The next time the price falls, you will have something better to look at than the price."
      disclaimer="This page is for education only. It keeps your own notes. It does not check them, and it is not investment advice or a recommendation to buy, hold or sell anything. Mutual fund investments are subject to market risks, read all scheme related documents carefully.">
      <Reasons />
      <NotesAndNext title="Good to know" next={[["article-write-down-why-you-bought-it.html", "Read: Write down why you bought it"], ["family-money-list.html", "Make a money list for your family"], ["ask.html", "What’s your money worry?"]]} notes={[
        ["You can’t remember why you bought it", "That is common. Write the name and leave the reason empty. It shows you which investments to look at first."],
        ["Your reason has changed", "Change the line. The page keeps the day you first wrote it and adds the day you changed it, so you can tell an old reason from a new one."],
        ["The price fell, but your reason still holds", "Check whether the whole market fell or only yours did. If it was only yours, read your reason again slowly."],
      ]} />
    </AreaPage>
  );
}
