import { CalcPage, calcMetadata } from "@/components/calc/page";
import { SipCalculator } from "@/components/calc/sip";

export const metadata = calcMetadata("calc-sip.html", "Honest SIP Calculator, This or That with Bhartendra", "See what a monthly SIP could grow to, how much of it is your own money, and what a few more years would add. An illustration for education, with every assumption in your hands.");

export default function Page() {
  return (
    <CalcPage file="calc-sip.html" title="Honest SIP" next={["calc-retirement.html", "calc-buckets.html", "calc-swp.html"]}
      intro="See what you could have, how much of it is your own money, and what a few more years would do."
      limits="It assumes the same return every year, which no market gives, and leaves out tax, costs and inflation.">
      <SipCalculator />
    </CalcPage>
  );
}
