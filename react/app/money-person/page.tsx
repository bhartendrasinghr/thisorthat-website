import { calcMetadata } from "@/components/calc/page";
import { Introductions } from "@/components/introductions";
import { AreaPage } from "@/components/research";
import { type Advisor, people } from "@/lib/people";
import { shows, siteData } from "@/lib/site";

export const metadata = calcMetadata("money-person.html", "Meet a mutual fund distributor, This or That with Bhartendra", "Meet AMFI-registered mutual fund distributors who have been guests on the show, watch their episodes, and ask for an introduction.");

export default function Page() {
  const data = siteData<Advisor[] | { advisors: Advisor[] }>("content/advisors.json");
  return (
    <AreaPage area="general" file="money-person.html" title="Meet a mutual fund distributor"
      intro="These are AMFI-registered distributors who have been guests on the show. They run their own independent businesses. This or That does not give investment advice or sell funds. Asking for an introduction is free."
      disclaimer="This or That with Bhartendra is a podcast and website, not a SEBI-registered investment adviser or a mutual fund distributor, and this page is not investment advice. We only make introductions to registered professionals; any engagement, fees and advice are strictly between you and them, so verify their registration before proceeding. Your details are used solely to make the introduction and are never sold or added to marketing lists. Mutual fund investments are subject to market risks; read all scheme-related documents carefully.">
      <Introductions people={people(Array.isArray(data) ? data : data.advisors, shows().episodes)} />
      <section className="border-t border-border">
        <div className="shell py-14">
          <h2 className="text-3xl font-bold tracking-tight">What happens when you ask for an introduction</h2>
          <ol className="mt-6 grid gap-8 lg:grid-cols-3">
            {[["You choose one person", "Fill in the short form on their page. Your request comes to us first, not to a list of sellers."], ["We introduce you", "We pass your name, contact details and what you wrote to that one person. We keep a copy so we can follow up."], ["They contact you", "What you do next is between the two of you. Write to us at any time and we will delete your request."]].map(([t, d], i) => <li key={t}><h3 className="num text-xl font-bold">{i + 1}. {t}</h3><p className="mt-2 text-muted-foreground">{d}</p></li>)}
          </ol>
        </div>
      </section>
      <section className="border-t border-border bg-muted">
        <dl className="shell grid gap-10 py-14 lg:grid-cols-3">
          {[["An introduction is not a recommendation", "Or an endorsement. Being listed here means a person is registered, and nothing more."], ["How they are paid", "Distributors earn a commission from the fund house, disclosed upfront. SEBI-registered advisers are paid a fee by you."], ["Check before you engage", "Look up any ARN on AMFI, and any adviser on SEBI, yourself. For a full financial plan that you pay a fee for, look for a SEBI-registered investment adviser. None are listed here."]].map(([t, d]) => <div key={t}><dt className="text-xl font-bold">{t}</dt><dd className="mt-2 text-muted-foreground">{d}</dd></div>)}
        </dl>
      </section>
    </AreaPage>
  );
}
