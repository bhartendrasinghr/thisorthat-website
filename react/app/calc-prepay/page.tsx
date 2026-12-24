import { CalcPage, calcMetadata } from "@/components/calc/page";
import { PrepayCalculator } from "@/components/calc/prepay";

export const metadata = calcMetadata("calc-prepay.html", "Home Loan Prepayment, This or That with Bhartendra", "See when your home loan clears if you prepay, and how much interest it saves. Add a little every month, once a year or today, or set the date you want to be free of it.");

export default function Page() {
  return (
    <CalcPage file="calc-prepay.html" title="Take years off your home loan" next={["calc-dreamhome.html", "calc-rentbuy.html", "calc-goal.html"]}
      intro="Set what you can add, or the date you want to be done. See the years and the interest that fall away."
      limits="It assumes a steady interest rate and that extra money shortens the loan rather than the EMI. It leaves out tax benefits and any charges. Confirm your own figures with your lender.">
      <PrepayCalculator />
    </CalcPage>
  );
}
