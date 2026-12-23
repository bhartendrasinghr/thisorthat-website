import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { SipCalculator } from "@/components/sip-calculator";
import { SitePage } from "@/components/site-page";

const title = "Honest SIP Calculator, ThisOrThat with Bhartendra";
const description = "See what a monthly SIP could grow to, how much of it is your own money, and what a few more years would add. An illustration for education, with every assumption in your hands.";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/calc-sip.html" },
  openGraph: { title, description, url: "/calc-sip.html", siteName: "ThisOrThat with Bhartendra", type: "website", images: "/og-image.png" },
  twitter: { card: "summary_large_image", title, description, images: "/og-image.png" },
};

const NEXT = [
  ["calc-retirement.html", "Real Retirement", "What you would need, after inflation"],
  ["calc-buckets.html", "3-Bucket Strategy", "How retirement money can be split by when it is needed"],
  ["calc-swp.html", "Systematic Withdrawal", "How long a pot lasts when you draw from it every month"],
];

export default function Page() {
  return (
    <SitePage file="calc-sip.html" disclaimer="This calculator is an illustration for education only. It assumes the same return every year, which no market gives, and leaves out tax, costs and inflation. It is not investment advice or a recommendation. Mutual fund investments are subject to market risk; read all scheme related documents carefully. For a decision about your own money, speak to a SEBI registered investment adviser.">
      <section className="bg-linear-to-b from-tint to-background">
        <div className="shell pt-12 pb-10 sm:pt-16">
          <h1 className="text-[clamp(40px,6vw,68px)] leading-[1.02] font-bold tracking-[-0.035em]">Honest SIP</h1>
          <p className="mt-4 max-w-[56ch] text-lg text-[#3d3a32] sm:text-xl">See what you could have, how much of it is your own money, and what a few more years would do.</p>
        </div>
      </section>
      <SipCalculator />
      <section className="shell py-16">
        <h2 className="text-3xl font-bold tracking-tight">Work out the next part</h2>
        <ul className="mt-6 border-t border-border">
          {NEXT.map(([href, name, what]) => (
            <li key={href} className="border-b border-border">
              <a href={href} className="group grid min-h-20 grid-cols-[1fr_auto] items-center gap-x-4 py-4 hover:text-primary sm:grid-cols-[5fr_7fr_auto]">
                <span className="text-xl font-bold">{name}</span>
                <span className="col-start-1 text-muted-foreground sm:col-start-auto">{what}</span>
                <ArrowRight aria-hidden className="col-start-2 row-span-2 row-start-1 size-5 text-primary transition-transform group-hover:translate-x-1 sm:col-start-auto sm:row-span-1" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </SitePage>
  );
}
