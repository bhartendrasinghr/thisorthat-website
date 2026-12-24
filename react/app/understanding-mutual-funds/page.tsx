import { calcMetadata } from "@/components/calc/page";
import { FundCategories } from "@/components/fund-categories";
import { Section } from "@/components/pulse";
import { YearBars } from "@/components/pulse-charts";
import { AreaPage, NotesAndNext } from "@/components/research";
import data from "@/content/fund-categories.json";

export const metadata = calcMetadata("understanding-mutual-funds.html", "Understanding Your Mutual Funds, All 42 SEBI Categories · This or That with Bhartendra", "Every SEBI mutual fund category in plain words: what it must hold, the index it is measured against, and how far it has fallen. Education, not advice.");

/** Nifty 50 Total Return Index, calendar years. */
const NIFTY: [number, number][] = [39.3, 41.9, 56.8, -51.3, 77.6, 19.2, -23.8, 29.4, 8.1, 32.9, -3.0, 4.4, 30.3, 4.6, 13.5, 16.1, 25.6, 5.7, 21.3, 10.1, 11.9].map((v, i) => [2005 + i, v]);
const down = NIFTY.filter(([, v]) => v < 0).length;
const LETTERS = [["A", "Safest borrowers"], ["B", "Weaker borrowers, higher interest"], ["C", "Riskiest borrowers"]];
const NUMERALS = [["I", "Little movement when rates change"], ["II", "Moderate movement"], ["III", "Large movement"]];

export default function Page() {
  return (
    <AreaPage area="learn" file="understanding-mutual-funds.html" title="Understanding your mutual funds"
      intro={`Every fund sits in one of ${data.length} categories. The category decides what the fund can buy, which index it is measured against, and how far it can fall.`}
      disclaimer="This page is for education only. It is not investment advice, not a recommendation and not a ranking of any category or scheme. Past returns tell you what happened, not what will. Mutual fund investments are subject to market risk; read all scheme related documents carefully. Before you act on any of it, speak to a SEBI registered investment adviser.">
      <section id="categories" className="shell scroll-mt-24 pb-16">
        <h2 className="sr-only">All {data.length} categories</h2>
        <FundCategories />
      </section>

      <Section tone="muted" title="The best year came right after the worst" intro="This is the Nifty 50 with dividends counted, the index much of Indian equity is measured against. In 2008 it halved. In 2009 it had its best year on this record.">
        <YearBars rows={NIFTY} label={`Nifty 50 total return for each year from 2005 to 2025. The best was 2009 at about 77.6 percent and the worst was 2008 at minus 51.3 percent. ${down} of ${NIFTY.length} years were negative.`} />
        <dl className="mt-8 grid gap-8 sm:grid-cols-3">
          {[["Best year, 2009", "+77.6%"], ["Worst year, 2008", "\u221251.3%"], ["Years that ended lower", `${down} of ${NIFTY.length}`]].map(([k, v]) => <div key={k} className="border-t border-foreground/20 pt-4"><dt className="text-muted-foreground">{k}</dt><dd className="num text-4xl font-bold tracking-tight">{v}</dd></div>)}
        </dl>
        <p className="mt-8 max-w-[72ch]">A fall of 51% needs a rise of about 105% to get back to where it was, so even 2009 did not fully repair 2008. That is worth knowing before you read any single good year.</p>
        <p className="mt-3 max-w-[80ch] text-[15px] text-muted-foreground">Calendar year returns of the Nifty 50 Total Return Index, rounded. Sources differ a little on 2009, from about 75.8% to 77.6%. 2026 is not finished, so it is left out.</p>
      </Section>

      <Section title="How to read a benchmark name" intro="Every category names an index. The names look like code, but each part means something.">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <div>
            <h3 className="text-xl font-bold">TRI means dividends are counted</h3>
            <p className="mt-2 text-muted-foreground">It stands for Total Return Index. Dividends are treated as reinvested. An index without them shows a lower number, which would make a fund look better than it is. Funds have had to use TRI since 2018.</p>
          </div>
          <div>
            <h3 className="text-xl font-bold">Hybrid names put debt first</h3>
            <p className="mt-2 text-muted-foreground">CRISIL Hybrid 85+15 Conservative is 85% debt and 15% equity. CRISIL Hybrid 35+65 Aggressive is 35% debt and 65% equity. Read it the other way round and you misjudge the risk.</p>
          </div>
          <div>
            <h3 className="text-xl font-bold">100, 150, 250 and 500 count companies</h3>
            <p className="mt-2 text-muted-foreground">Companies are ranked by market value twice a year. A ratio such as 50:25:25 is the split between large, mid and small.</p>
            <dl className="num mt-4 border-t border-border">{[["1 to 100", "Large cap, as in Nifty 100"], ["101 to 250", "Mid cap, as in Nifty Midcap 150"], ["251 onwards", "Small cap, as in Nifty Smallcap 250"], ["1 to 500", "Most of the listed market, as in Nifty 500"]].map(([k, v]) => <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-border py-3"><dt className="font-bold">{k}</dt><dd>{v}</dd></div>)}</dl>
          </div>
          <div>
            <h3 className="text-xl font-bold">Duration is how much rates move the price</h3>
            <p className="mt-2 text-muted-foreground">Macaulay duration is the average wait, in years, to get your money back from a set of bonds. If rates rise by 1%, a duration of 5 means the price falls by roughly 5%. If rates fall by 1%, it rises by about as much.</p>
          </div>
        </div>
        <div className="mt-14 rounded-xl bg-tint p-6 sm:p-8">
          <h3 className="text-2xl font-bold tracking-tight">A-I, B-II: two risks in one code</h3>
          <p className="mt-2 max-w-[64ch]">Debt benchmarks carry a letter and a numeral. A-I is safe borrowers and very short bonds. B-II is weaker borrowers and medium length bonds.</p>
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            {[["The letter: will the borrower repay?", LETTERS], ["The numeral: how far do rates move it?", NUMERALS]].map(([t, rows]) => (
              <div key={t as string}><h4 className="font-bold">{t as string}</h4>
                <dl className="mt-2 border-t border-foreground/20">{(rows as string[][]).map(([k, v]) => <div key={k} className="grid grid-cols-[3rem_1fr] border-b border-foreground/20 py-3"><dt className="text-lg font-bold">{k}</dt><dd>{v}</dd></div>)}</dl>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <div className="border-t border-border">
        <NotesAndNext title="Read the fall before the growth" next={[["ways-to-invest-in-equity.html", "Other ways to invest in equity"], ["asset-allocator.html", "See what a mix holds"], ["funds.html", "Look up any fund"], ["money-person.html", "Ask someone registered"]]}
          notes={[
            ["The growth went to those who stayed", "The worst 12 months is what people had to sit through to get it. Someone who sold in the middle got a different number."],
            ["Where the figures come from", "Growth is the rough 10 year return a year of the category's benchmark or average, as of July 2026. The worst 12 months is that benchmark's worst one year stretch, mostly in the 2008 to 2009 crash. All are rounded."],
            ["Risk labels vary by scheme", "The label shown is the usual one for the category. Each scheme publishes its own every month. Category rules are summarised here, so check the SEBI circular and the scheme document."],
          ]} />
      </div>
    </AreaPage>
  );
}
