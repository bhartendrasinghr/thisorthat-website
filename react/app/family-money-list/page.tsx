import { calcMetadata } from "@/components/calc/page";
import { FamilyMoneyList } from "@/components/family-list";
import { Out } from "@/components/money-dates-parts";
import { AreaPage, NotesAndNext } from "@/components/research";
import { HINDI } from "@/lib/lang";

export const metadata = calcMetadata("family-money-list.html", "A money list for your family, This or That with Bhartendra", "List your family’s bank accounts, insurance, investments, loans and the people to call on one page. Print it, or fill it in by hand. Nothing you type is sent to us.", ["family-money-list.html", "hi-family-money-list.html"]);

const SEARCH: [string, string, string][] = [
  ["Old bank accounts", "https://udgam.rbi.org.in/unclaimed-deposits/#/login", "UDGAM, by the Reserve Bank of India"],
  ["Insurance", "https://bimabharosa.irdai.gov.in/", "Bima Bharosa, by the insurance regulator"],
  ["Mutual funds", "https://app.mfcentral.com/investor/signin", "MITRA, on MF Central"],
  ["Shares and dividends", "https://www.iepf.gov.in/content/iepf/global/master/Home/Home.html", "IEPF Authority"],
];

export default function Page() {
  return (
    <AreaPage area="general" file="family-money-list.html" twin={HINDI("hi-family-money-list.html")} title="A money list for your family"
      intro="If you fell ill tomorrow, would your family know which bank to call? Put it all on one page, print it, and keep it at home."
      disclaimer="This page is for education only. It is not legal, tax or investment advice, and the list you make here is not a will. For a will, or a question about who inherits what, speak to a lawyer.">
      <FamilyMoneyList />
      <NotesAndNext title="Good to know" next={[["do-you-both-know.html", "Do you both know where the money is? Ten questions for two"], ["article-if-only-one-of-you-knows-where-the-money-is.html", "Read: If only one of you knows where the money is"], ["money-dates.html", "See the money dates coming up"], ["ask.html", "What’s your money worry?"]]} notes={[
        ["This list is not a will", "It tells your family what there is and where to look. It doesn’t decide who gets what."],
        ["A nominee may not be the final owner", <>For shares and mutual funds, SEBI says a nominee collects the money and holds it for the legal heirs. Other products can work differently, so ask a lawyer about your own case. Source: <Out href="https://www.sebi.gov.in/sebi_data/faqfiles/jan-2026/1767611333081.pdf">SEBI’s questions and answers for investors, question 32</Out>. Checked 26 December 2026.</>],
        ["Looking for money someone left behind?", <>These are the official places to search.<ul className="mt-2 space-y-1.5">{SEARCH.map(([what, href, name]) => <li key={what}><strong className="text-foreground">{what}:</strong> <Out href={href}>{name}</Out></li>)}</ul><span className="mt-2 block">Named in a <Out href="https://www.pib.gov.in/PressReleasePage.aspx?PRID=2208730">government press release of 26 December 2025</Out>.</span><a href="/find-forgotten-money.html" className="mt-2 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">See what to keep ready for each one</a></>],
      ]} />
    </AreaPage>
  );
}
