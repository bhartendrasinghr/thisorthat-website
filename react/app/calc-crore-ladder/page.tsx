import { CroreLadderCalculator } from "@/components/calc/crore-ladder";
import { CalcPage, calcMetadata } from "@/components/calc/page";

export const metadata = calcMetadata("calc-crore-ladder.html", "The Crore Ladder, ThisOrThat with Bhartendra", "Pick a target from ₹1 crore to ₹10 crore and see what it asks for every month, or once today, over 5 to 30 years at a rate you assume.");

export default function Page() {
  return (
    <CalcPage file="calc-crore-ladder.html" title="What does each crore ask of you?" next={["calc-crorepati.html", "calc-sip-reality.html", "calc-goal.html"]}
      intro="Pick a target, the years you can give it and a rate to assume. See the amount, and what the crore will buy when it arrives."
      limits="The rates are assumptions you choose, not what any fund, deposit or category will return. It leaves out tax and costs, and uses 6% inflation.">
      <CroreLadderCalculator />
    </CalcPage>
  );
}
