import { calcMetadata } from "@/components/calc/page";
import { ForgottenMoney } from "@/components/forgotten-money";
import { AreaPage, NotesAndNext } from "@/components/research";

export const metadata = calcMetadata("find-forgotten-money.html", "Find money your family forgot. This or That with Bhartendra", "Old bank accounts, insurance, mutual funds, shares and PF: where to search for each on official sites, what to keep ready, and who pays you.");

export default function Page() {
  return (
    <AreaPage area="general" file="find-forgotten-money.html" title="Find money your family forgot"
      intro="An old FD, a policy nobody claimed, PF from a first job. Tick what you have found at home, and see where to search for the money."
      disclaimer="This page is for education only. It is not legal, tax or investment advice. We don’t search or claim for you, and we can’t see what you find. If a family disagrees about who should get the money, speak to a lawyer.">
      <ForgottenMoney />
      <NotesAndNext title="Good to know" next={[["family-money-list.html", "Make a money list so this doesn’t happen again"], ["ep-032-how-your-pf-actually-gets-stuck-and-what-to-do.html", "Watch: How PF gets stuck, and what to do"], ["ep-061-nominee-vs-legal-heir-vs-will-the-truth-every.html", "Watch: Nominee, legal heir or will"], ["article-if-only-one-of-you-knows-where-the-money-is.html", "Read: If only one of you knows where the money is"], ["ask.html", "What’s your money worry?"]]} notes={[
        ["Finding a name is not the same as getting the money", "The bank, insurer, fund house or authority will check your papers before it pays."],
        ["No result doesn’t always mean no money", "The name may be spelt another way, or the account may not be old enough to show up. Ask the bank or company too."],
      ]} />
    </AreaPage>
  );
}
