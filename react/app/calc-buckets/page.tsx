import { BucketsCalculator } from "@/components/calc/buckets";
import { CalcPage, calcMetadata } from "@/components/calc/page";

export const metadata = calcMetadata("calc-buckets.html", "Three Buckets Retirement Planner, This or That with Bhartendra", "Split your retirement money by when you will spend it, then watch year by year whether it lasts, and what closes the gap if it does not.");

export default function Page() {
  return (
    <CalcPage file="calc-buckets.html" title="Three buckets, one question: does it last?" next={["calc-swp.html", "calc-retirement.html", "asset-allocator.html"]}
      intro="Money you need soon sits still. Money you need much later gets time to grow. See how that runs, year by year."
      limits="It uses steady average returns. Real markets are uneven, and a bad first few years can empty a plan sooner than shown. It leaves out tax on moving money between buckets.">
      <BucketsCalculator />
    </CalcPage>
  );
}
