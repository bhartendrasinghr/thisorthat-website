import { CalcPage, calcMetadata } from "@/components/calc/page";
import { Rule72Calculator } from "@/components/calc/rule-72";

export const metadata = calcMetadata("calc-rule72.html", "Rule of 72, How fast does your money double? · This or That", "Divide 72 by a yearly rate to see how many years money takes to double. It works on savings, loans and prices.");

export default function Page() {
  return (
    <CalcPage file="calc-rule72.html" title="How fast does money double?" next={["calc-sip.html", "calc-crore-ladder.html", "calc-retirement.html"]}
      intro="Take 72 and divide it by the yearly rate. That is roughly how many years it takes. It is the one sum worth keeping in your head."
      limits="It assumes the same rate every year, which no market gives, and leaves out tax and costs.">
      <Rule72Calculator />
    </CalcPage>
  );
}
