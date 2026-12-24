import { AssetMix } from "@/components/calc/mix";
import { CalcPage, calcMetadata } from "@/components/calc/page";
import { Questions } from "@/components/calc/questions";

export const metadata = calcMetadata("asset-allocator.html", "Asset mix explorer, This or That with Bhartendra", "Set a split across equity, debt, gold and cash and see what each part is there to do. Investor education, not advice.");

export default function Page() {
  return (
    <CalcPage file="asset-allocator.html" title="See what a mix holds" next={["asset-classes.html", "calc-mf-portfolio.html", "calc-goal.html"]}
      intro="Much of how your money behaves comes from the split. Set one and see what each part is there to do. You choose the numbers."
      limits="It does not assess your risk or suggest a mix, a security or a scheme. The examples only show how mixes differ.">
      <AssetMix />
      <Questions items={[
        ["When will you need it?", "Equity can take years to recover from a fall. Money you need soon has less time to wait."],
        ["What would you do in a fall?", "A mix only works if you can hold it through a bad year. Picture the equity part down by a third, and be honest about how you would react."],
        ["Is there an emergency fund?", "Without one, a surprise bill can force you to sell at a bad time."],
        ["Who can check it with you?", "A SEBI registered investment adviser can look at your whole situation."],
      ]} />
    </CalcPage>
  );
}
