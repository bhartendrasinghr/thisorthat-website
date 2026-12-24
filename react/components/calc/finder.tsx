"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const QUESTIONS: { q: string; tools: [href: string, name: string, what: string][] }[] = [
  { q: "Am I on track?", tools: [
    ["calc-plan.html", "Your full financial plan", "Every goal together, and whether it fits"],
    ["calc-retirement.html", "Real Retirement", "What you would need, after inflation"],
    ["calc-goal.html", "Goal Planner", "How much to save each month for a goal"]] },
  { q: "I'm starting a SIP", tools: [
    ["calc-sip.html", "Honest SIP", "What it could grow to, and what more years add"],
    ["calc-sip-reality.html", "The SIP Reality Check", "The worst, average and best a Sensex SIP has done"],
    ["calc-crorepati.html", "Become a Crorepati", "When a monthly amount reaches the crore"]] },
  { q: "Should I buy a house?", tools: [
    ["calc-rentbuy.html", "Rent vs Buy", "Both paths, with stamp duty and upkeep counted"],
    ["calc-dreamhome.html", "Dream Home Plan", "How big a home loan your income can handle"],
    ["calc-prepay.html", "Home Loan Prepayment", "What paying early saves"]] },
  { q: "I'm near retirement", tools: [
    ["calc-buckets.html", "3-Bucket Strategy", "Money split by when you will need it"],
    ["calc-swp.html", "Systematic Withdrawal", "How long a pot lasts when you draw from it"],
    ["calc-retirement.html", "Real Retirement", "What you would need, after inflation"]] },
  { q: "What do my funds hold?", tools: [
    ["funds.html", "Look up a fund", "Any fund's past, from AMFI data"],
    ["calc-mf-portfolio.html", "Equity fund mix explorer", "What a mix of categories holds underneath"],
    ["category-compass.html", "Category Compass", "How each category looks against its own past"]] },
  { q: "I want to learn first", tools: [
    ["understanding-mutual-funds.html", "Understanding mutual funds", "Every SEBI category in plain language"],
    ["asset-classes.html", "Asset classes", "What each kind of asset is, and how it behaves"],
    ["wealth-levers.html", "The three levers of wealth", "Amount, return and time, side by side"]] },
];

/** Six questions in the reader's words, each leading to the three tools that answer it. */
export function Finder() {
  const [picked, setPicked] = useState(0);
  const { q, tools } = QUESTIONS[picked];
  return (
    <div className="overflow-hidden rounded-xl bg-foreground text-white lg:grid lg:grid-cols-[5fr_7fr]">
      <div className="p-6 sm:p-8">
        <h2 id="finder" className="text-2xl font-bold tracking-tight">What are you trying to work out?</h2>
        <ToggleGroup type="single" value={String(picked)} onValueChange={(v) => v && setPicked(Number(v))} aria-labelledby="finder" className="mt-5 grid w-full gap-1 sm:grid-cols-2 lg:grid-cols-1">
          {QUESTIONS.map((x, i) => (
            <ToggleGroupItem key={x.q} value={String(i)} className="h-12 w-full justify-start rounded-lg px-4 text-lg font-semibold text-[#ded9cd] hover:bg-white/10 hover:text-white data-[state=on]:bg-white data-[state=on]:text-foreground">{x.q}</ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <ul aria-live="polite" aria-label={q} className="flex flex-col justify-center divide-y divide-white/15 border-t border-white/15 px-6 sm:px-8 lg:border-t-0 lg:border-l">
        {tools.map(([href, name, what]) => (
          <li key={href}>
            <a href={href} data-ga-intent={q} className="group flex items-center justify-between gap-6 py-6 sm:py-7">
              <span><strong className="block text-2xl tracking-tight group-hover:underline">{name}</strong><span className="mt-1 block text-[#c9c3b5]">{what}</span></span>
              <ArrowRight aria-hidden className="size-6 shrink-0 text-marigold transition-transform group-hover:translate-x-1" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
