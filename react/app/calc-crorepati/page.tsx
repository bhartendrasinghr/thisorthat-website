import { CrorepatiCalculator } from "@/components/calc/crorepati";
import { CalcPage, calcMetadata } from "@/components/calc/page";

export const metadata = calcMetadata("calc-crorepati.html", "Become a Crorepati, ThisOrThat with Bhartendra", "See when a monthly amount could reach your first crore, invested or in a savings account, what that crore will buy by then, and why the first quarter is the slowest.");

export default function Page() {
  return (
    <CalcPage file="calc-crorepati.html" title="Become a Crorepati" next={["calc-sip.html", "calc-goal.html", "calc-retirement.html"]}
      intro="Everyone wants the crore. Few people look at the road. Set your monthly amount and see how long it is."
      limits="It assumes the same return every year, which no market gives, and leaves out tax and costs. Savings account rates vary.">
      <CrorepatiCalculator />
    </CalcPage>
  );
}
