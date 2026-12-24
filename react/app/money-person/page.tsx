import { calcMetadata } from "@/components/calc/page";
import { Introductions } from "@/components/introductions";
import { AreaPage } from "@/components/research";
import { type Advisor, people } from "@/lib/people";
import { shows, siteData } from "@/lib/site";

export const metadata = calcMetadata("money-person.html", "Talk to a human, This or That with Bhartendra", "Meet AMFI-registered mutual fund distributors who have been on the show, watch them, and ask for an introduction. Free, and we are not paid for it.");

export default function Page() {
  const data = siteData<Advisor[] | { advisors: Advisor[] }>("content/advisors.json");
  return (
    <AreaPage area="general" file="money-person.html" title="Talk to a human"
      intro="Pick an AMFI-registered distributor you have heard on the show, watch them, and ask us for an introduction. Free, and we are not paid for it."
      disclaimer="This or That with Bhartendra is a podcast and website, not a SEBI-registered investment adviser or a mutual fund distributor, and this page is not investment advice. We only make introductions to registered professionals; any engagement, fees and advice are strictly between you and them, so verify their registration before proceeding. Your details are used solely to make the introduction and are never sold or added to marketing lists. Mutual fund investments are subject to market risks; read all scheme-related documents carefully.">
      <Introductions people={people(Array.isArray(data) ? data : data.advisors, shows().episodes)} />
      <section className="border-t border-border bg-muted">
        <dl className="shell grid gap-10 py-14 lg:grid-cols-3">
          {[["An introduction is not a recommendation", "Or an endorsement. Being listed here means a person is registered, and nothing more."], ["How they are paid", "Distributors earn a commission from the fund house, disclosed upfront. SEBI-registered advisers are paid a fee by you."], ["Check before you engage", "Look up any ARN on AMFI, and any adviser on SEBI, yourself."]].map(([t, d]) => <div key={t}><dt className="text-xl font-bold">{t}</dt><dd className="mt-2 text-muted-foreground">{d}</dd></div>)}
        </dl>
      </section>
    </AreaPage>
  );
}
