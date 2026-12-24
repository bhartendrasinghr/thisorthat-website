import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { FundLookup } from "@/components/fund-lookup";
import { SitePage } from "@/components/site-page";

const title = "Look up a fund, This or That with Bhartendra";
const description = "Look up any Indian mutual fund and see what it actually did: returns, its worst twelve months, its deepest fall and how long it took to recover. Facts only, no recommendations.";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/funds.html" },
  openGraph: { title, description, url: "/funds.html", siteName: "This or That with Bhartendra", type: "website", images: "/og-image.png" },
  twitter: { card: "summary_large_image", title, description, images: "/og-image.png" },
};

const NEXT = [
  ["understanding-mutual-funds.html", "What each category actually is"],
  ["multicap-vs-flexicap.html", "Multi cap or flexi cap?"],
  ["category-compass.html", "How each category looks against its past"],
  ["money-person.html", "Ask someone registered"],
];

export default function Page() {
  return (
    <SitePage file="funds.html" disclaimer="Every figure on this page is arithmetic on NAVs published by AMFI and the fund houses. It is provided for education only. It is not investment advice, not a recommendation, and not a ranking. Past returns tell you what happened, not what will. Mutual fund investments are subject to market risk; read all scheme related documents carefully. Before you act on any of it, speak to a SEBI registered investment adviser or an AMFI registered mutual fund distributor.">
      <FundLookup />
      <section className="border-t border-border bg-muted">
        <div className="shell grid gap-10 py-16 lg:grid-cols-[5fr_7fr]">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">We don&rsquo;t rank funds</h2>
            <p className="mt-4 max-w-[46ch] text-muted-foreground">
              Telling you which one to buy is advice, and it takes a registration we do not hold. What you get here is the same
              set of facts a professional would start from.
            </p>
          </div>
          <ul className="border-t border-border">
            {NEXT.map(([href, label]) => (
              <li key={href} className="border-b border-border">
                <a href={href} className="group flex min-h-16 items-center justify-between gap-4 text-lg font-semibold hover:text-primary">
                  {label}<ArrowRight aria-hidden className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </SitePage>
  );
}
