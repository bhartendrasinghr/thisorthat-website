import { HouseIncome } from "@/components/calc/house-income";
import { calcMetadata, EDUCATION } from "@/components/calc/page";
import { Questions } from "@/components/calc/questions";
import { Out } from "@/components/money-dates-parts";
import { HINDI } from "@/lib/lang";
import { AreaPage, NotesAndNext } from "@/components/research";

export const metadata = calcMetadata("calc-house-income.html", "Own a house but short of cash? Four ways it can help, This or That with Bhartendra", "Move to a smaller home, rent out a part, take a reverse mortgage or share the cost with your children. See what each could bring in every month, and the catches.", ["calc-house-income.html", "hi-house-income.html"]);

const WAYS: { name: string; house: string; watch: string; back: string }[] = [
  { name: "Move to a smaller home", house: "You sell it and own a smaller one.", watch: "You may owe tax on the sale. You also leave neighbours, doctors and shops you know.", back: "No. Buying the old house back is rarely possible." },
  { name: "Rent out a part of the house", house: "You still own it and live in it.", watch: "The rent is taxable income. You share your space, and you need a written agreement and a tenant you trust.", back: "Yes, when the agreement ends." },
  { name: "Take a reverse mortgage", house: "You still own it and live in it, but it is pledged to the bank.", watch: "The payments usually end after a fixed term, and the family has a loan to settle later.", back: "Yes, if you repay the loan with its interest." },
  { name: "The children share the cost", house: "Nothing changes.", watch: "It depends on their jobs and their own bills. One child may end up paying more than the others.", back: "Yes, but talk about it early." },
];

export default function Page() {
  return (
    <AreaPage area="general" file="calc-house-income.html" twin={HINDI("hi-house-income.html")} title="A big house, but not enough cash"
      intro="You can own a home worth crores and still run short every month. Here are four ways the house or the family can help, with the sums and the catches. This page doesn’t pick one for you."
      disclaimer={`This page is an illustration for education only. It uses steady rates and leaves out tax, inflation and each bank’s own charges. It is not legal or tax advice. ${EDUCATION}`}>
      <HouseIncome />
      <section className="shell pt-16">
        <h2 className="text-3xl font-bold tracking-tight">What each way asks of you</h2>
        <ul className="mt-6 grid gap-x-12 border-t border-border sm:grid-cols-2">
          {WAYS.map((w) => (
            <li key={w.name} className="border-b border-border py-7">
              <h3 className="text-xl font-bold">{w.name}</h3>
              <dl className="mt-3 max-w-[54ch] space-y-3">
                {[["The house", w.house], ["What to watch for", w.watch], ["Can you change your mind?", w.back]].map(([t, d]) => <div key={t}><dt className="font-semibold">{t}</dt><dd className="text-muted-foreground">{d}</dd></div>)}
              </dl>
            </li>
          ))}
        </ul>
      </section>
      <Questions items={[
        ["Where do you want to live at 80?", "Think about stairs, a lift, a hospital nearby and who could reach you quickly."],
        ["Whose name is on the papers?", "Selling, or borrowing against the house, needs clear papers. Check them before you need the money."],
        ["Do the children expect to get the house?", "Ask them now. It is easier to hear the answer before a decision than after it."],
        ["What if one of you is left alone?", "Work out the monthly money again for one person, and check who can sign."],
      ]} />
      <NotesAndNext title="Good to know" next={[["ep-009-women-money-and-mindset-lisa-pallavi-barbora-on.html", "Lisa Pallavi Barbora on women and money"], ["family-money-list.html", "Make a money list for your family"], ["calc-retirement.html", "Work out what retirement needs"], ["ask.html", "What’s your money worry?"]]} notes={[
        ["Who can take a reverse mortgage", <>RBI says a homeowner above 60 can, if the papers are clear and the house is their main home. For a couple, at least one must be above 60. The owner pays the house taxes and looks after the house. Source: <Out href="https://www.rbi.org.in/scripts/FS_FAQs.aspx?Id=77">RBI’s questions and answers, question 18</Out>.</>],
        ["Terms differ from bank to bank", <>Bank of Baroda lists a 15-year term that may be extended, a limit of ₹1 crore with interest, and a rate of 10.5%. It can also change the payment every five years, after valuing the house again. Source: <Out href="https://bankofbaroda.bank.in/loans/other-loans/baroda-ashray-reverse-mortgage-loan">Bank of Baroda</Out>. We use its terms only as an example. Ask any bank for its own terms in writing.</>],
        ["Tax", <>We have not confirmed how reverse mortgage payments are taxed under today’s law, so we don’t state a rule here. Ask a chartered accountant about that, and about tax on a sale and on rent.</>],
        ["When we checked", "We read both sources on 27 December 2026. Rates and rules change, so look at them again before you decide."],
      ]} />
    </AreaPage>
  );
}
