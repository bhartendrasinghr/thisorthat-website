import { ArrowRight } from "lucide-react";
import { Finder } from "@/components/calc/finder";
import { calcMetadata, RISK, type Tool, TOOLS } from "@/components/calc/page";
import { Newsletter } from "@/components/newsletter";
import { SitePage } from "@/components/site-page";

export const metadata = calcMetadata("calculators.html", "Calculators, This or That with Bhartendra", "A full financial plan and honest calculators for SIPs, retirement, home loans and goals. See the real number and the working behind it. No signup, nothing to buy.");

const GROUPS: { title: string; what: string; tools: Tool[] }[] = [
  { title: "Plan", what: "Start from what you want the money to do.", tools: ["calc-plan.html", "calc-goal.html", "calc-lifestyle.html"] },
  { title: "Invest", what: "What time and a monthly amount can do, and what they have done.", tools: ["calc-sip.html", "calc-sip-reality.html", "calc-crorepati.html", "calc-crore-ladder.html", "calc-rule72.html"] },
  { title: "Home", what: "The biggest cheque most families write.", tools: ["calc-dreamhome.html", "calc-rentbuy.html", "calc-prepay.html"] },
  { title: "Retire", what: "How much, and how to make it last.", tools: ["calc-retirement.html", "calc-buckets.html", "calc-swp.html", "calc-house-income.html"] },
  { title: "Look inside", what: "What a mix really holds.", tools: ["asset-allocator.html", "calc-mf-portfolio.html"] },
];
/** Pages written in Hindi. */
const HINDI: [href: string, name: string][] = [
  ["hi-mutual-funds.html", "म्यूचुअल फंड कैसे काम करते हैं"],
  ["hi-family-money-list.html", "परिवार के लिए पैसों की लिस्ट"],
  ["hi-house-income.html", "घर बड़ा है, पर हाथ में पैसे कम"],
];
const READ: [href: string, name: string, what: string][] = [
  ["family-money-list.html", "A money list for your family", "One page to fill in, print and keep at home"],
  ["one-money-job-a-month.html", "One money job a month", "Twelve small jobs, one for each month, with reminders"],
  ["check-before-you-send-money.html", "Check before you send money", "Tip groups, trading apps, UPI IDs and police calls"],
  ["do-you-both-know.html", "Do you both know where the money is?", "Ten questions for two people at home, and what to show each other"],
  ["find-forgotten-money.html", "Find money your family forgot", "Old accounts, policies, funds, shares and PF, and where to search"],
  ["why-i-bought-it.html", "Why did I buy this?", "Write your reason for each fund and share, and read it again later"],
  ["market-pulse.html", "Market Pulse", "What moved Indian money this month"],
  ["ipo-checker.html", "IPO check", "One IPO next to the same money in the Nifty"],
  ["ipo-tracker.html", "IPO tracker", "Every mainboard listing, year by year"],
  ["category-compass.html", "Category Compass", "Equity categories against their own past"],
  ["multicap-vs-flexicap.html", "Multi cap or flexi cap", "What SEBI asks of each, and what they hold"],
  ["ways-to-invest-in-equity.html", "Ways to invest in equity", "Every route in India, and the catch on each"],
];

export default function Page() {
  return (
    <SitePage file="calculators.html" disclaimer={`These tools are illustrations for education only. Their growth rates are assumptions, not promises. They are not investment advice or a recommendation. ${RISK}`}>
      <section className="bg-linear-to-b from-tint to-background">
        <div className="shell pt-12 pb-10 sm:pt-16">
          <h1 className="max-w-[18ch] text-[clamp(40px,6vw,68px)] leading-[1.02] font-bold tracking-[-0.035em]">Free calculators</h1>
          <p className="mt-4 max-w-[56ch] text-lg text-[#3d3a32] sm:text-xl">See the answer and how we got it. No sign-up, and we don&apos;t sell you anything.</p>
        </div>
      </section>
      <div className="shell"><Finder /></div>
      <div className="shell pt-20 pb-8">
        {GROUPS.map((g) => (
          <section key={g.title} className="grid gap-x-16 gap-y-4 border-t border-border py-10 lg:grid-cols-[4fr_8fr]">
            <div><h2 className="text-3xl font-bold tracking-tight">{g.title}</h2><p className="mt-2 max-w-[32ch] text-muted-foreground">{g.what}</p></div>
            <ul className="divide-y divide-border">
              {g.tools.map((href) => (
                <li key={href}>
                  <a href={href} className="group flex min-h-20 items-center justify-between gap-6 py-4 hover:text-primary">
                    <span><strong className="block text-xl">{TOOLS[href][0]}</strong><span className="text-muted-foreground">{TOOLS[href][1]}</span></span>
                    <ArrowRight aria-hidden className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <section className="shell pb-20">
        <h2 className="text-3xl font-bold tracking-tight">Prefer to look things up?</h2>
        <ul className="mt-6 grid gap-x-16 border-t border-border sm:grid-cols-2">
          {READ.map(([href, name, what]) => (
            <li key={href} className="border-b border-border"><a href={href} className="block py-5 hover:text-primary"><strong className="text-lg">{name}</strong><span className="block text-muted-foreground">{what}</span></a></li>
          ))}
        </ul>
      </section>
      <section lang="hi" className="shell pb-20">
        <h2 className="text-3xl font-bold tracking-tight">हिंदी में पढ़ें</h2>
        <ul className="mt-6 grid gap-x-16 border-t border-border sm:grid-cols-2">
          {HINDI.map(([href, name]) => <li key={href} className="border-b border-border"><a href={href} className="block py-5 text-lg font-bold hover:text-primary">{name}</a></li>)}
        </ul>
      </section>
      <Newsletter page="calculators" />
    </SitePage>
  );
}
