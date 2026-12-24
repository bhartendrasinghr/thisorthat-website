import { DreamHomeCalculator } from "@/components/calc/dream-home";
import { CalcPage, calcMetadata } from "@/components/calc/page";

export const metadata = calcMetadata("calc-dreamhome.html", "Dream Home Plan, This or That with Bhartendra", "How much home fits your income? The 3/20/30/40 rule of thumb, with the real EMI, the interest, and how long the down payment takes to save.");

export default function Page() {
  return (
    <CalcPage file="calc-dreamhome.html" title="A home that leaves room to live" next={["calc-rentbuy.html", "calc-prepay.html", "calc-goal.html"]}
      intro="A bank tells you what you qualify for. This shows what the EMI leaves you with, and how far away the down payment is."
      limits="It uses a rule of thumb and a fixed interest rate; real home loan rates float. It leaves out stamp duty, registration, GST, maintenance and tax benefits.">
      <DreamHomeCalculator />
    </CalcPage>
  );
}
