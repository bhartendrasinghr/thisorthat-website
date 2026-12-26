import { ArrowDown, ArrowRight } from "lucide-react";
import { calcMetadata } from "@/components/calc/page";
import { FundTable, MonthLedger, OpenStatement, PortfolioMap } from "@/components/portfolio";
import { TintPage } from "@/components/research";
import { type Advisor, people } from "@/lib/people";
import { shows, siteData } from "@/lib/site";

// A preview: kept out of search engines, the menu, the footer and the site's own search until it can read a statement.
export const metadata = { ...calcMetadata("my-portfolio.html", "My portfolio, This or That with Bhartendra", "Open your mutual fund statement and see every fund you own on one page. It opens in your own browser and is never sent to us."), robots: { index: false, follow: true } };

export default function Page() {
  const data = siteData<Advisor[] | { advisors: Advisor[] }>("content/advisors.json");
  const guests = people(Array.isArray(data) ? data : data.advisors, shows().episodes);
  return (
    <TintPage area="general" file="my-portfolio.html"
      disclaimer="This page is for education only. It describes a statement. It is not investment advice, a rating or a recommendation. This or That with Bhartendra is a podcast and website, not a SEBI-registered investment adviser or a mutual fund distributor. For a decision about your own money, speak to a SEBI-registered investment adviser. Mutual fund investments are subject to market risks; read all scheme-related documents carefully.">
      <p className="bg-marigold"><span className="shell block py-2.5 text-base font-medium">This is a preview. The portfolio is made up, and opening a real statement isn’t switched on yet.</span></p>
      <section className="bg-tint">
        <div className="shell grid items-center gap-10 py-12 *:min-w-0 lg:grid-cols-[7fr_5fr] lg:gap-16 lg:py-16">
          <div>
            <h1 className="max-w-[14ch] text-[clamp(42px,6vw,72px)] leading-none font-bold tracking-[-0.04em]">See everything you own in mutual funds</h1>
            <p className="mt-5 max-w-[46ch] text-lg text-[#3d3a32] sm:text-xl">Open your statement to see all your funds on one page, and what changed since last month. We show you the facts. We don’t score your funds or tell you what to do.</p>
            <a href="#portfolio" className="mt-6 inline-flex min-h-11 items-center gap-2 text-lg font-semibold text-primary hover:underline">Look at a sample first<ArrowDown aria-hidden className="size-5" /></a>
          </div>
          <OpenStatement />
        </div>
      </section>
      <PortfolioMap />
      <MonthLedger />
      <FundTable />
      <section className="bg-tint">
        <div className="shell py-16">
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <div className="max-w-[62ch]">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Would you like to talk to someone about it?</h2>
              <p className="mt-4 text-[#3d3a32]">These mutual fund distributors have all been guests on the show. We ask everyone this, whatever their portfolio looks like, and nothing from your statement goes with you. Distributors earn a commission from fund houses. An introduction is not a recommendation.</p>
            </div>
            <a href="money-person.html" className="group inline-flex min-h-12 items-center gap-2 rounded-[10px] bg-primary px-6 font-semibold text-white hover:bg-[#01367f]">Meet a distributor<ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" /></a>
          </div>
          <div className="mt-10 -mr-6 overflow-x-auto pr-6 pb-2 lg:mr-0 lg:overflow-visible lg:p-0">
          <ul className="flex gap-4 lg:grid lg:grid-cols-8">
            {guests.map((p) => (
              <li key={p.slug} className="w-32 shrink-0 lg:w-auto">
                <a href={`money-person.html#${p.slug}`} className="group block text-base">
                  {p.photo ? <img src={p.photo} alt="" loading="lazy" className="aspect-[5/6] w-full rounded-xl bg-white object-cover object-top" /> : <span aria-hidden className="grid aspect-[5/6] place-items-center rounded-xl bg-white text-2xl font-bold">{p.first[0]}</span>}
                  <span className="mt-2.5 block leading-tight font-semibold group-hover:text-primary group-hover:underline">{p.name}</span><span className="num mt-1 block text-[15px] text-[#4a4f5a]">{p.reg}</span>
                </a>
              </li>
            ))}
          </ul>
          </div>
        </div>
      </section>
    </TintPage>
  );
}
