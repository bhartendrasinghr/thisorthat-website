import { calcMetadata } from "@/components/calc/page";
import { LeversCalculator } from "@/components/calc/levers";
import { AreaPage, NotesAndNext } from "@/components/research";

export const metadata = calcMetadata("wealth-levers.html", "Saving, Return and Time: What Builds Wealth · ThisOrThat with Bhartendra", "Two people save the same amount ten years apart. See how the gap grows, then try your own monthly amount, return and years. Education, not advice.");

export default function Page() {
  return (
    <AreaPage area="learn" file="wealth-levers.html" title="Three things build wealth" intro="How much you save, the return you earn, and how long you leave it. They do not pull equally hard, and seeing which does what makes it all simpler."
      disclaimer="This page is an illustration for education only. It assumes the same return every year, which no market gives, and leaves out tax and costs. It is not investment advice or a recommendation. Mutual fund investments are subject to market risk; read all scheme related documents carefully. For a decision about your own money, speak to a SEBI registered investment adviser.">
      <LeversCalculator />
      <NotesAndNext title="The three, in one line each" next={[["calc-sip.html", "See what a SIP could become"], ["calc-goal.html", "Work back from a goal"], ["calc-plan.html", "Work out your full plan"]]}
        notes={[
          ["Time", "It multiplies everything else, and it is the one you cannot buy back. If you feel late, you have still got the years ahead, and those count in full."],
          ["Return", "It multiplies too, but nobody controls it. More return over long stretches has come with bigger falls along the way."],
          ["Savings", "It adds rather than multiplies, and it is the one in your hands. A small raise in the amount every year does more than it seems."],
        ]} />
    </AreaPage>
  );
}
