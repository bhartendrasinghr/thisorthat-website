import { CalcPage, calcMetadata } from "@/components/calc/page";
import { SwpCalculator } from "@/components/calc/swp";

export const metadata = calcMetadata("calc-swp.html", "SWP Calculator, Systematic Withdrawal Plan · This or That with Bhartendra", "Take a monthly amount from your savings and see how long the money lasts, with inflation counted. See the most that would last as long as you need.");

export default function Page() {
  return (
    <CalcPage file="calc-swp.html" title="How long will your money last?" next={["calc-retirement.html", "calc-buckets.html", "calc-sip.html"]}
      intro="You spent decades building it. A systematic withdrawal plan, or SWP, pays you from it every month. See how much it can carry."
      limits="It assumes the same return every year, which no market gives; poor early years can empty a pot much sooner. It leaves out tax and costs.">
      <SwpCalculator />
    </CalcPage>
  );
}
