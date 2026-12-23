import { GoalCalculator } from "@/components/calc/goal";
import { CalcPage, calcMetadata } from "@/components/calc/page";

export const metadata = calcMetadata("calc-goal.html", "Goal Planner, ThisOrThat with Bhartendra", "Start with the goal and the date. See what it could cost by then, what it asks of you each month, and how more time or a smaller goal changes the number.");

export default function Page() {
  return (
    <CalcPage file="calc-goal.html" title="Goal Planner" next={["calc-dreamhome.html", "calc-sip.html", "calc-retirement.html"]}
      intro="A home in five years, a child's college in twelve. Start with what you want and when, and work back to the monthly amount."
      limits="It assumes the same return and the same price rise every year, which never happens, and leaves out tax and costs.">
      <GoalCalculator />
    </CalcPage>
  );
}
