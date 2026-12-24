import { CrorepatiCalculator } from "@/components/calc/crorepati";
import { CalcPage, calcMetadata } from "@/components/calc/page";

export const metadata = calcMetadata("calc-crorepati.html", "Become a Crorepati, This or That with Bhartendra", "See when a monthly amount could reach your first crore, invested or in a savings account, what that crore will buy by then, and why the first quarter is the slowest.");

export default function Page() {
  return (
    <CalcPage file="calc-crorepati.html" title="Become a Crorepati" next={["calc-sip.html", "calc-goal.html", "calc-retirement.html"]}
      intro="How long will it take you to reach ₹1 crore? Enter what you save each month."
      limits="It assumes the same return every year, which no market gives, and leaves out tax and costs. Savings account rates vary.">
      <CrorepatiCalculator />
    </CalcPage>
  );
}
