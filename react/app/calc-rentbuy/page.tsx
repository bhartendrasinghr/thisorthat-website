import { CalcPage, calcMetadata } from "@/components/calc/page";
import { RentBuyCalculator } from "@/components/calc/rent-buy";

export const metadata = calcMetadata("calc-rentbuy.html", "Rent vs Buy Calculator, This or That with Bhartendra", "Rent or buy, with stamp duty, society fees and the down payment's other uses all counted. See which path leaves you with more on your own numbers.");

export default function Page() {
  return (
    <CalcPage file="calc-rentbuy.html" title="Rent or buy the same house?" next={["calc-dreamhome.html", "calc-prepay.html", "calc-goal.html"]}
      intro="Most calculators leave out stamp duty, society fees and what the down payment could have done elsewhere. This one counts them all."
      limits="It uses steady rates and a rent that rises 6% a year. It leaves out tax benefits, tax on gains, brokerage, moving costs and the cost of selling the house.">
      <RentBuyCalculator />
    </CalcPage>
  );
}
