import { ArrowRight } from "lucide-react";
import { calcMetadata } from "@/components/calc/page";
import { CategoryCompass } from "@/components/category-compass";
import { SitePage } from "@/components/site-page";

export const metadata = calcMetadata("category-compass.html", "Category Compass, This or That with Bhartendra", "Seven equity categories against their own past: how expensive, which way prices moved and how much they swung. NSE index data held back three months. Education, not advice.");

const READ = [
  ["Expensive is not the same as bad", "A category can look cheap or dear against its past for years. Nothing here says when that changes."],
  ["These are indices, not funds", "An index has clean data going back years. Your fund carries its manager's choices and costs, so it can do better or worse."],
  ["Your mix starts with your goals", "How much sits in large, mid or small companies depends on what the money is for and how long it can wait."],
];
const NEXT = [["understanding-mutual-funds.html", "What each category actually is"], ["multicap-vs-flexicap.html", "Multi cap or flexi cap?"], ["money-person.html", "Ask someone registered"]];

export default function Page() {
  return (
      <SitePage file="category-compass.html" disclaimer="Category Compass is investor education. It is not investment advice, not a research report, not a rating and not a recommendation to buy, sell or switch any scheme or category, and it does not forecast anything. It describes market indices, not mutual funds, using NSE data held back by three months. Index returns shown are price returns before dividends, fund costs and taxes. Past performance may or may not be sustained in future. Mutual fund investments are subject to market risks; read all scheme related documents carefully. For advice on your own money, speak to a SEBI registered investment adviser.">
        <section className="bg-linear-to-b from-tint to-background">
          <div className="shell pt-12 pb-10 sm:pt-16">
            <h1 className="max-w-[20ch] text-[clamp(40px,6vw,68px)] leading-[1.02] font-bold tracking-[-0.035em]">Each equity category, against its own past</h1>
            <p className="mt-4 max-w-[56ch] text-lg text-[#3d3a32] sm:text-xl">How expensive it is, which way it moved and how much it swung. Facts only: no score, no ranking and no forecast.</p>
          </div>
        </section>
        <CategoryCompass />
        <section className="shell grid gap-12 py-16 lg:grid-cols-[7fr_5fr] lg:gap-16">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">How to read this</h2>
            <dl className="mt-6 space-y-6">{READ.map(([t, d]) => <div key={t}><dt className="text-xl font-bold">{t}</dt><dd className="mt-1 max-w-[60ch] text-muted-foreground">{d}</dd></div>)}</dl>
          </div>
          <ul className="self-start border-t border-border">
            {NEXT.map(([href, label]) => (
              <li key={href} className="border-b border-border"><a href={href} className="group flex min-h-16 items-center justify-between gap-4 text-lg font-semibold hover:text-primary">{label}<ArrowRight aria-hidden className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" /></a></li>
            ))}
          </ul>
        </section>
      </SitePage>
  );
}
