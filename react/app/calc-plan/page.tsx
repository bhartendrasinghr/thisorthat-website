import { FullPlan } from "@/components/calc/full-plan";
import { CalcPage, calcMetadata } from "@/components/calc/page";

export const metadata = calcMetadata("calc-plan.html", "Full Financial Plan, This or That with Bhartendra", "Put every goal in one place, see what they need every month together, and whether that fits what you have left. No login, and your numbers stay in your browser.");

export default function Page() {
  return (
    <CalcPage file="calc-plan.html" title="Do all your goals fit together?" next={["calc-retirement.html", "calc-goal.html", "calc-buckets.html"]}
      intro="One goal at a time, everything looks doable. Put them side by side and see what they need every month. Your numbers stay in your browser, with no login."
      limits="It uses steady returns and price rises that you can change, and leaves out tax and fund costs. Real markets are uneven.">
      <FullPlan />
    </CalcPage>
  );
}
