import { CalcPage, calcMetadata } from "@/components/calc/page";
import { SipRealityCalculator } from "@/components/calc/sip-reality";

export const metadata = calcMetadata("calc-sip-reality.html", "The SIP Reality Check, This or That with Bhartendra", "Most SIP calculators show one smooth line. This shows 30 years of Sensex history: how often a SIP ended in a loss, and the worst, average and best it did.");

export default function Page() {
  return (
    <CalcPage file="calc-sip-reality.html" title="What SIPs have really done" next={["calc-sip.html", "calc-goal.html", "calc-crore-ladder.html"]}
      intro="Real markets do not move in a smooth line. See the worst, the average and the best over 30 years of the Sensex."
      limits="It shows past results of an index, which nobody can invest in directly. Past performance may or may not be sustained in future and is not a guarantee of any future returns.">
      <SipRealityCalculator />
    </CalcPage>
  );
}
