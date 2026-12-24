import { LifestyleCalculator } from "@/components/calc/lifestyle";
import { CalcPage, calcMetadata } from "@/components/calc/page";

export const metadata = calcMetadata("calc-lifestyle.html", "Lifestyle Inflation Tracker, This or That with Bhartendra", "You earn more than you did five years ago. See how much of each extra ₹100 you keep, and how your savings rate then compares with now.");

export default function Page() {
  return (
    <CalcPage file="calc-lifestyle.html" title="Where did the raises go?" next={["calc-goal.html", "calc-rentbuy.html", "calc-sip.html"]}
      intro="You earn more than you used to, and it doesn't feel like it. That happens to almost everyone. See where the extra went."
      limits="It compares two moments and assumes a steady return in between, which no market gives. It leaves out tax and rising prices.">
      <LifestyleCalculator />
    </CalcPage>
  );
}
