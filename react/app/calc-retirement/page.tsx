import { CalcPage, calcMetadata } from "@/components/calc/page";
import { RetirementCalculator } from "@/components/calc/retirement";

export const metadata = calcMetadata("calc-retirement.html", "Real Retirement Calculator, This or That with Bhartendra", "See what your retirement could cost after inflation, what you would invest each month to get there, and what a few more working years change. Every assumption is yours to move.");

export default function Page() {
  return (
    <CalcPage file="calc-retirement.html" title="Real Retirement" next={["calc-swp.html", "calc-buckets.html", "calc-sip.html"]}
      intro="₹2 crore feels like a lot today. See what your life could cost by the time you stop working, and what you would need to save from now."
      limits="It assumes the same return and the same inflation every year, which never happens, and leaves out tax, medical costs and any pension.">
      <RetirementCalculator />
    </CalcPage>
  );
}
